import { lineLabel } from '../../hexagrams'
import type { YaoLine } from '../../state'
import styles from './result.module.css'

type Props = { lines: YaoLine[] }

/** Left panel — the six yao, displayed 上爻→初爻, yang solid / yin broken, moving in 朱砂. */
export function YaoPanel({ lines }: Props) {
  return (
    <section className={styles.resultPanel}>
      <div className={styles.panelHeader}>
        <h2>卦象 · 六爻</h2>
        <span>上爻在上</span>
      </div>
      <div className={styles.yaoList}>
        {[5, 4, 3, 2, 1, 0].map((i) => {
          const line = lines[i]
          const type = line?.type ?? 'yang'
          return (
            <div key={i} className={styles.yaoRow} data-moving={line?.moving ? 'true' : 'false'}>
              <span className={styles.yaoLabel}>{lineLabel(line, i)}</span>
              <span className={styles.yaoBar} data-type={type}>
                {type === 'yang' ? <i /> : (<><i /><i /></>)}
              </span>
              {line?.moving ? <span className={styles.movingDot} /> : <span />}
            </div>
          )
        })}
      </div>
      <div className={styles.yaoLegend}>
        <span>━ 阳爻</span>
        <span>╴╴ 阴爻</span>
        <span>● 朱砂为动爻</span>
      </div>
    </section>
  )
}
