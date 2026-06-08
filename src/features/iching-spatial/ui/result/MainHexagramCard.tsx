import type { Trigram } from '../../bagua'
import type { HexagramRecord } from '../../state'
import { YaoGlyph } from '../YaoGlyph'
import styles from './result.module.css'

// unicode trigram symbols keyed by trigram key (bottom-to-top lines)
const SYMBOL: Record<string, string> = {
  qian: '☰', dui: '☱', li: '☲', zhen: '☳', xun: '☴', kan: '☵', gen: '☶', kun: '☷',
}

type Props = {
  hexagram: HexagramRecord
  upper: Trigram
  lower: Trigram
  summary: string
  movingIndices: number[]
}

export function MainHexagramCard({ hexagram, upper, lower, summary, movingIndices }: Props) {
  return (
    <section className={`${styles.resultPanel} ${styles.col2} ${styles.mainHexagramCard}`}>
      <div className={styles.mainName}>{hexagram.name}</div>
      <div className={styles.mainMeta}>上{upper.name}下{lower.name} · 第{hexagram.king_wen_index}卦</div>
      <div className={styles.trigramPair}>
        <TrigramCell t={upper} role="上卦" />
        <TrigramCell t={lower} role="下卦" />
      </div>
      <div className={styles.mainGlyph}>
        <YaoGlyph lines={hexagram.lines_bottom_to_top} size="large" moving={movingIndices} />
      </div>
      <p className={styles.mainSummary}>{summary}</p>
    </section>
  )
}

function TrigramCell({ t, role }: { t: Trigram; role: string }) {
  return (
    <div className={styles.trigramCell}>
      <div className={styles.trigramSymbol}>{SYMBOL[t.key] ?? '☰'}</div>
      <div className={styles.trigramCaption}>{t.name} · {t.element}</div>
      <div className={styles.trigramRole}>{role}</div>
    </div>
  )
}
