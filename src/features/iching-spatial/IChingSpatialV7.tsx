import { useEffect, useReducer, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent } from 'react'
import { ICHING_ASSETS } from './assets'
import { TRIGRAM_BY_KEY, TRIGRAMS } from './bagua'
import { loadHexagramRecords, resolveHexagramSet } from './hexagrams'
import styles from './IChingSpatialDemo.module.css'
import { SceneCanvasV7 } from './scene/SceneCanvasV7'
import { createCoinCastLines, ichingReducer, initialIChingState } from './state'
import type { HexagramRecord } from './state'
import { CastButton } from './ui/CastButton'
import { HexagramDrawer } from './ui/HexagramDrawer'
import { HexagramRevealOverlay } from './ui/HexagramRevealOverlay'
import { IChingResultPage } from './ui/result/IChingResultPage'
import { RitualPointerEffects } from './ui/RitualPointerEffects'

export function IChingSpatialV7() {
  const [state, dispatch] = useReducer(ichingReducer, initialIChingState)
  const [hexagrams, setHexagrams] = useState<HexagramRecord[]>([])
  const [metadataError, setMetadataError] = useState<string | null>(null)
  const [taijiFluidPaused, setTaijiFluidPaused] = useState(false)
  const [hoveredGate, setHoveredGate] = useState<string | null>(null)
  const [view, setView] = useState<'ritual' | 'result'>('ritual')
  const tooltipRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let mounted = true
    loadHexagramRecords()
      .then((records) => mounted && setHexagrams(records))
      .catch((error: unknown) =>
        mounted && setMetadataError(error instanceof Error ? error.message : 'metadata load failed'),
      )
    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    if (state.phase !== 'entry') return
    const timer = window.setTimeout(() => dispatch({ type: 'ENTRY_DONE' }), 1800)
    return () => window.clearTimeout(timer)
  }, [state.phase])

  useEffect(() => {
    if (state.phase !== 'casting') return
    if (state.lines.length >= state.pendingLines.length) return
    const timer = window.setTimeout(() => dispatch({ type: 'REVEAL_NEXT_LINE' }), state.lines.length === 0 ? 560 : 940)
    return () => window.clearTimeout(timer)
  }, [state.lines.length, state.pendingLines.length, state.phase])

  useEffect(() => {
    if (state.phase !== 'hexagramReveal' || state.lines.length !== 6 || hexagrams.length === 0) return
    const timer = window.setTimeout(() => {
      dispatch({ type: 'HEXAGRAM_COMPLETE', ...resolveHexagramSet(hexagrams, state.lines) })
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [hexagrams, state.lines, state.phase])

  function handleCast() {
    dispatch({ type: 'START_CAST', pendingLines: createCoinCastLines() })
  }

  function handleScenePointerMove(event: PointerEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    dispatch({ type: 'SET_PLATE_POINTER', x, y })
    if (tooltipRef.current) {
      tooltipRef.current.style.left = `${event.clientX}px`
      tooltipRef.current.style.top = `${event.clientY}px`
    }
  }

  function handleScenePointerLeave() {
    setTaijiFluidPaused(false)
    setHoveredGate(null)
    dispatch({ type: 'SET_PLATE_HOVER', hovered: false })
  }

  const trigram = hoveredGate ? TRIGRAM_BY_KEY[hoveredGate] : null

  // 解卦页 — rendering this unmounts the ritual <section> (and its WebGL canvas),
  // freeing the GPU while the reducer state persists for 返回起卦.
  if (view === 'result' && state.currentHexagram) {
    return (
      <IChingResultPage
        state={state}
        hexagrams={hexagrams}
        onBack={() => setView('ritual')}
        onRecast={() => {
          dispatch({ type: 'RESET' })
          setView('ritual')
        }}
      />
    )
  }

  return (
    <section className={styles.root} onPointerMove={handleScenePointerMove} onPointerLeave={handleScenePointerLeave}>
      {/* static ink background image (replaces the always-decoding 1080p loop) */}
      <img className={styles.wujiBackground} src={ICHING_ASSETS.images.wujiBg} alt="" aria-hidden="true" />
      {/* entry video only mounts during the entry phase, then unmounts (frees the decoder) */}
      {state.phase === 'entry' && (
        <video
          className={styles.entryVideo}
          data-visible="true"
          src={ICHING_ASSETS.video.entry}
          autoPlay
          muted
          playsInline
        />
      )}

      <div className={styles.canvasLayer}>
        <SceneCanvasV7
          state={state}
          dispatch={dispatch}
          hexagrams={hexagrams}
          taijiFluidPaused={taijiFluidPaused}
          onHoverGate={setHoveredGate}
        />
      </div>

      {/* fixed, upright bagua names on a TRUE CIRCLE around the wheel (static DOM, no per-frame cost).
          R is the circle radius in vmin; offsets are equal-magnitude vmin => a real circle. */}
      <div className={styles.wheelNamesRing} aria-hidden="true">
        {TRIGRAMS.map((t) => {
          const R = 34
          const a = (t.angleDeg * Math.PI) / 180
          const dx = R * Math.sin(a)
          const dy = -R * Math.cos(a)
          return (
            <div
              key={t.key}
              className={styles.wheelName}
              data-hot={hoveredGate === t.key ? 'true' : 'false'}
              style={{ '--dx': `${dx}vmin`, '--dy': `${dy}vmin` } as CSSProperties}
            >
              <span className={styles.wheelNameChar}>{t.name}</span>
              <span className={styles.wheelNameEl}>{t.element}</span>
            </div>
          )
        })}
      </div>

      <RitualPointerEffects state={state} />
      <HexagramRevealOverlay
        hexagram={state.currentHexagram}
        phase={state.phase}
        movingLines={state.lines.filter((l) => l.moving).map((l) => l.index)}
      />

      {/* right-side entry to the reading page — appears once a hexagram is cast */}
      {state.phase === 'result' && state.currentHexagram && (
        <button type="button" className={styles.openReadingButton} onClick={() => setView('result')}>
          <span className={styles.openReadingName}>{state.currentHexagram.name}</span>
          <span className={styles.openReadingCta}>展开解卦 · 青铜卦书 →</span>
        </button>
      )}

      <div className={styles.interactionHint}>
        拖拽旋转罗盘 · 悬停八卦门 · 点击卦门聚焦 · 投币起卦
      </div>

      {/* gate tooltip follows the cursor */}
      <div ref={tooltipRef} className={styles.gateTooltip} data-visible={trigram ? 'true' : 'false'}>
        {trigram && (
          <>
            <span className={styles.gateTooltipName}>
              {trigram.name}
              <i>{trigram.element}</i>
            </span>
            <span className={styles.gateTooltipMeaning}>{trigram.meaning}</span>
          </>
        )}
      </div>

      {metadataError && <div className={styles.statusToast}>{metadataError}</div>}

      <CastButton phase={state.phase} disabled={hexagrams.length === 0} drawerOpen={state.drawerOpen} onCast={handleCast} />
      <HexagramDrawer
        open={state.drawerOpen}
        hexagrams={hexagrams}
        currentHexagram={state.currentHexagram}
        onToggle={() => dispatch({ type: 'TOGGLE_DRAWER' })}
        onSelect={(hexagram) => dispatch({ type: 'SELECT_HEXAGRAM', hexagram })}
      />
    </section>
  )
}
