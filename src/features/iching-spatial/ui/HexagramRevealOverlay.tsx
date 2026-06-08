import { useEffect, useRef, useState } from 'react'
import type { IChingState } from '../state'
import styles from '../IChingSpatialDemo.module.css'
import { YaoGlyph } from './YaoGlyph'

type Props = {
  hexagram: IChingState['currentHexagram']
  phase: IChingState['phase']
  movingLines?: number[]
}

/** Top-of-screen result: on each new hexagram the energy "绽放" bursts once, then the
 *  name + gold glyph PERSIST above the wheel until the next cast (no side panels). */
export function HexagramRevealOverlay({ hexagram, phase, movingLines }: Props) {
  const [shown, setShown] = useState<IChingState['currentHexagram']>(null)
  const [visible, setVisible] = useState(false) // persistent name + glyph
  const [bursting, setBursting] = useState(false) // transient rays/rings
  const [burstKey, setBurstKey] = useState(0)
  const burstTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    if ((phase === 'result' || phase === 'hexagramReveal') && hexagram) {
      setShown(hexagram)
      setVisible(true)
      setBursting(true)
      setBurstKey((k) => k + 1)
      window.clearTimeout(burstTimer.current)
      burstTimer.current = window.setTimeout(() => setBursting(false), 2200)
    } else if (phase === 'casting' || phase === 'idle' || phase === 'entry') {
      setVisible(false)
      setBursting(false)
    }
    return () => window.clearTimeout(burstTimer.current)
  }, [hexagram?.id, phase])

  return (
    <div className={styles.revealOverlay} data-active={visible ? 'true' : 'false'} aria-hidden="true">
      {shown && (
        <div key={burstKey} className={styles.revealInner}>
          {bursting && (
            <>
              <div className={styles.revealRays} />
              <div className={styles.revealRing} />
              <div className={styles.revealRing} data-delay="true" />
            </>
          )}
          <div className={styles.revealName}>{shown.name}</div>
          <div className={styles.revealGlyph}>
            <YaoGlyph lines={shown.lines_bottom_to_top} size="small" moving={movingLines} />
          </div>
        </div>
      )}
    </div>
  )
}
