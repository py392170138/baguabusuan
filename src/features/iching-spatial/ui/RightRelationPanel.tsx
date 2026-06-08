import type { IChingState } from '../state'
import styles from '../IChingSpatialDemo.module.css'
import { YaoGlyph } from './YaoGlyph'

type RightRelationPanelProps = {
  state: IChingState
}

export function RightRelationPanel({ state }: RightRelationPanelProps) {
  const movingLines = state.lines.filter((line) => line.moving)

  return (
    <section className={styles.panel} aria-label="演算变爻">
      <div className={styles.panelHeader}>
        <h2>演算 · 变爻</h2>
        <span>{state.phase === 'casting' ? '铜钱行' : '静观'}</span>
      </div>
      <div className={styles.relationStack}>
        <RelationItem label="本卦" name={state.currentHexagram?.name ?? '未成'} glyph={state.currentHexagram} />
        <RelationItem label="互卦" name={state.mutualHexagram?.name ?? '待生成'} glyph={state.mutualHexagram} />
        <RelationItem label="变卦" name={state.changedHexagram?.name ?? '待生成'} glyph={state.changedHexagram} />
      </div>
      <div className={styles.movingSummary}>
        <span>动爻</span>
        <strong>{movingLines.length ? movingLines.map((line) => `${line.index + 1}爻`).join('、') : '无'}</strong>
      </div>
    </section>
  )
}

function RelationItem({ label, name, glyph }: { label: string; name: string; glyph: IChingState['currentHexagram'] }) {
  return (
    <div className={styles.relationItem}>
      <YaoGlyph lines={glyph?.lines_bottom_to_top ?? null} size="medium" />
      <div>
        <span>{label}</span>
        <strong>{name}</strong>
      </div>
    </div>
  )
}

