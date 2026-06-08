import { useEffect, useReducer, useState } from 'react'
import type { PointerEvent } from 'react'
import { ICHING_ASSETS } from './assets'
import { loadHexagramRecords, resolveHexagramSet } from './hexagrams'
import styles from './IChingSpatialDemo.module.css'
import { SceneCanvas } from './scene/SceneCanvas'
import { createCoinCastLines, ichingReducer, initialIChingState } from './state'
import type { HexagramRecord } from './state'
import { CastButton } from './ui/CastButton'
import { HexagramDrawer } from './ui/HexagramDrawer'
import { LeftResultPanel } from './ui/LeftResultPanel'
import { RightRelationPanel } from './ui/RightRelationPanel'
import { RitualPointerEffects } from './ui/RitualPointerEffects'

export function IChingSpatialDemo() {
  const [state, dispatch] = useReducer(ichingReducer, initialIChingState)
  const [hexagrams, setHexagrams] = useState<HexagramRecord[]>([])
  const [metadataError, setMetadataError] = useState<string | null>(null)
  const [taijiFluidPaused, setTaijiFluidPaused] = useState(false)

  useEffect(() => {
    let mounted = true
    loadHexagramRecords()
      .then((records) => {
        if (mounted) setHexagrams(records)
      })
      .catch((error: unknown) => {
        if (mounted) setMetadataError(error instanceof Error ? error.message : 'metadata load failed')
      })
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
    const timer = window.setTimeout(() => dispatch({ type: 'REVEAL_NEXT_LINE' }), state.lines.length === 0 ? 520 : 920)
    return () => window.clearTimeout(timer)
  }, [state.lines.length, state.pendingLines.length, state.phase])

  useEffect(() => {
    if (state.phase !== 'hexagramReveal' || state.lines.length !== 6 || hexagrams.length === 0) return
    const timer = window.setTimeout(() => {
      dispatch({
        type: 'HEXAGRAM_COMPLETE',
        ...resolveHexagramSet(hexagrams, state.lines),
      })
    }, 980)
    return () => window.clearTimeout(timer)
  }, [hexagrams, state.lines, state.phase])

  function handleCast() {
    dispatch({ type: 'START_CAST', pendingLines: createCoinCastLines() })
  }

  function handleScenePointerMove(event: PointerEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    const dx = (x - 0.5) / 0.36
    const dy = (y - 0.62) / 0.24
    const overPlate = dx * dx + dy * dy <= 1
    const taijiDx = (x - 0.5) / 0.13
    const taijiDy = (y - 0.55) / 0.16
    const overTaiji = taijiDx * taijiDx + taijiDy * taijiDy <= 1

    if (overPlate) dispatch({ type: 'SET_PLATE_POINTER', x, y })
    if (overPlate !== state.plateHovered) dispatch({ type: 'SET_PLATE_HOVER', hovered: overPlate })
    setTaijiFluidPaused((current) => (current === overTaiji ? current : overTaiji))
  }

  function handleScenePointerLeave() {
    setTaijiFluidPaused(false)
    dispatch({ type: 'SET_PLATE_HOVER', hovered: false })
  }

  return (
    <section className={styles.root} onPointerMove={handleScenePointerMove} onPointerLeave={handleScenePointerLeave}>
      <video className={styles.wujiBackground} src={ICHING_ASSETS.video.wuji} autoPlay muted loop playsInline />
      <video
        className={styles.entryVideo}
        data-visible={state.phase === 'entry' ? 'true' : 'false'}
        src={ICHING_ASSETS.video.entry}
        autoPlay
        muted
        playsInline
      />

      <div className={styles.canvasLayer}>
        <SceneCanvas state={state} dispatch={dispatch} hexagrams={hexagrams} taijiFluidPaused={taijiFluidPaused} />
      </div>
      <RitualPointerEffects state={state} />

      <div className={styles.uiLayer}>
        <aside className={styles.leftSafeZone}>
          <LeftResultPanel state={state} />
        </aside>
        <main className={styles.centerSafeZone} aria-hidden="true" />
        <aside className={styles.rightSafeZone}>
          <RightRelationPanel state={state} />
        </aside>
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
