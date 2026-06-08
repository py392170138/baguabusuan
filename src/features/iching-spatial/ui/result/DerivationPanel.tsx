import type { HexagramRecord } from '../../state'
import { YaoGlyph } from '../YaoGlyph'
import styles from './result.module.css'

type Props = {
  current: HexagramRecord
  mutual: HexagramRecord
  changed: HexagramRecord
  movingIndices: number[]
}

/** Right panel — 本卦 → 互卦 → 变卦 derivation chain (from real line data). */
export function DerivationPanel({ current, mutual, changed, movingIndices }: Props) {
  const hasMoving = movingIndices.length > 0
  return (
    <section className={`${styles.resultPanel} ${styles.col3}`}>
      <div className={styles.panelHeader}>
        <h2>演算 · 变爻</h2>
        <span>{hasMoving ? `动爻 ${movingIndices.length}` : '六爻皆静'}</span>
      </div>
      <div className={styles.chain}>
        <ChainItem label="本卦" record={current} moving={movingIndices} />
        <div className={styles.chainArrow}>↓</div>
        <ChainItem label="互卦" record={mutual} />
        <div className={styles.chainArrow}>↓</div>
        {hasMoving ? (
          <ChainItem label="变卦" record={changed} />
        ) : (
          <div className={styles.chainNote}>无动爻 · 本卦不变</div>
        )}
      </div>
    </section>
  )
}

function ChainItem({ label, record, moving }: { label: string; record: HexagramRecord; moving?: number[] }) {
  return (
    <div className={styles.chainItem}>
      <YaoGlyph lines={record.lines_bottom_to_top} size="small" moving={moving} />
      <div>
        <div className={styles.chainLabel}>{label}</div>
        <div className={styles.chainName}>{record.name}</div>
      </div>
    </div>
  )
}
