import { useMemo } from 'react'
import { gatesForHexagram, TRIGRAM_BY_KEY } from '../../bagua'
import { getHexagramText } from '../../data/hexagramTexts'
import { buildReading } from '../../data/interpretation'
import { resolveHexagramSet } from '../../hexagrams'
import type { HexagramRecord, IChingState } from '../../state'
import { DerivationPanel } from './DerivationPanel'
import { DetailTabs } from './DetailTabs'
import { MainHexagramCard } from './MainHexagramCard'
import { ResultHeader } from './ResultHeader'
import styles from './result.module.css'
import { YaoPanel } from './YaoPanel'

type Props = {
  state: IChingState
  hexagrams: HexagramRecord[]
  onBack: () => void
  onRecast: () => void
}

/** 青铜卦书 — reading-focused interpretation page (no 3D / video). */
export function IChingResultPage({ state, hexagrams, onBack, onRecast }: Props) {
  const view = useMemo(() => {
    const current = state.currentHexagram
    if (!current) return null
    // recompute 本/互/变 from the real lines (correct for both cast and drawer-pick)
    const set = hexagrams.length ? resolveHexagramSet(hexagrams, state.lines) : null
    const cur = set?.currentHexagram ?? current
    const changed = set?.changedHexagram ?? current
    const mutual = set?.mutualHexagram ?? current
    const gates = gatesForHexagram(cur.lines_bottom_to_top)
    const upper = (gates && TRIGRAM_BY_KEY[gates.upper]) || TRIGRAM_BY_KEY.qian
    const lower = (gates && TRIGRAM_BY_KEY[gates.lower]) || TRIGRAM_BY_KEY.qian
    const texts = getHexagramText(cur.king_wen_index, cur)
    const movingIndices = state.lines.filter((l) => l.moving).map((l) => l.index)
    const reading = buildReading(state.lines, cur, changed, upper, lower, texts)
    return { cur, changed, mutual, upper, lower, texts, movingIndices, reading }
  }, [state.currentHexagram, state.lines, hexagrams])

  if (!view) {
    return (
      <div className={styles.page}>
        <div className={styles.emptyState}>
          <span>本次卦象数据已失效，请返回重新起卦。</span>
          <button type="button" className={styles.ghostBtn} onClick={onBack}>返回起卦</button>
        </div>
      </div>
    )
  }

  const { cur, changed, mutual, upper, lower, texts, movingIndices, reading } = view
  const trigramLabel = `上${upper.name}下${lower.name} · 第${cur.king_wen_index}卦`

  return (
    <div className={styles.page}>
      <ResultHeader hexagram={cur} trigramLabel={trigramLabel} onBack={onBack} onRecast={onRecast} />
      <div className={styles.columns}>
        <YaoPanel lines={state.lines} />
        <MainHexagramCard hexagram={cur} upper={upper} lower={lower} summary={texts.summary || '—'} movingIndices={movingIndices} />
        <DerivationPanel current={cur} mutual={mutual} changed={changed} movingIndices={movingIndices} />
      </div>
      <DetailTabs reading={reading} texts={texts} current={cur} changed={changed} hasMoving={movingIndices.length > 0} />
    </div>
  )
}
