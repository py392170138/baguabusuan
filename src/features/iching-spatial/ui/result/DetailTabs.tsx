import { useState } from 'react'
import type { HexagramText } from '../../data/hexagramTexts'
import type { Reading } from '../../data/interpretation'
import type { HexagramRecord } from '../../state'
import styles from './result.module.css'

type TabKey = 'situation' | 'key' | 'change' | 'action' | 'source'

const TABS: { key: TabKey; label: string }[] = [
  { key: 'situation', label: '局势' },
  { key: 'key', label: '关键' },
  { key: 'change', label: '变化' },
  { key: 'action', label: '行动' },
  { key: 'source', label: '原文' },
]

type Props = {
  reading: Reading
  texts: HexagramText
  current: HexagramRecord
  changed: HexagramRecord
  hasMoving: boolean
}

export function DetailTabs({ reading, texts, current, changed, hasMoving }: Props) {
  const [active, setActive] = useState<TabKey>('situation')

  return (
    <div className={styles.detail}>
      <div className={styles.tabBar} role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            className={styles.tab}
            data-active={active === t.key ? 'true' : 'false'}
            onClick={() => setActive(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div key={active} className={styles.tabBody}>
        {active === 'situation' && reading.situation.map((p, i) => <p key={i}>{p}</p>)}

        {active === 'key' &&
          reading.keyPoints.map((k, i) => (
            <div key={i} className={styles.keyPoint}>
              <div className={styles.keyHead}>
                <span className={styles.keyLabel}>{k.label}</span>
                <span className={styles.keyPos}>{k.position}</span>
              </div>
              <p>{k.text}</p>
            </div>
          ))}

        {active === 'change' && (
          <>
            <p className={styles.changeChain}>
              <strong className={styles.emphGold}>{current.name}</strong>
              {hasMoving ? (
                <>
                  {' → '}
                  <strong className={styles.emphCinnabar}>{changed.name}</strong>
                </>
              ) : (
                ' （本卦不变）'
              )}
            </p>
            {reading.change.map((p, i) => <p key={i}>{p}</p>)}
          </>
        )}

        {active === 'action' && reading.action.map((p, i) => <p key={i}>{p}</p>)}

        {active === 'source' && (
          <>
            <div className={styles.sourceBlock}>
              <div className={styles.sourceLabel}>卦辞</div>
              <div className={styles.sourceText}>
                {texts.judgement || <span className={styles.sourceMuted}>（卦辞从略）</span>}
              </div>
            </div>
            <div className={styles.sourceBlock}>
              <div className={styles.sourceLabel}>象曰</div>
              <div className={styles.sourceText}>
                {texts.image || <span className={styles.sourceMuted}>（象辞从略）</span>}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
