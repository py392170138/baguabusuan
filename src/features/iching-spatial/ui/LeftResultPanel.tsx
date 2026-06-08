import { lineLabel } from '../hexagrams'
import type { IChingState, YaoLine } from '../state'
import styles from '../IChingSpatialDemo.module.css'

type LeftResultPanelProps = {
  state: IChingState
}

export function LeftResultPanel({ state }: LeftResultPanelProps) {
  return (
    <section className={styles.panel} aria-label="卦象六爻">
      <div className={styles.panelHeader}>
        <h2>卦象 · 六爻</h2>
        <span>{state.currentHexagram?.name ?? '待起卦'}</span>
      </div>
      <div className={styles.yaoList}>
        {[5, 4, 3, 2, 1, 0].map((lineIndex) => {
          const line = state.lines[lineIndex]
          return <YaoRow key={lineIndex} line={line} lineIndex={lineIndex} active={state.activeLineIndex === lineIndex} />
        })}
      </div>
      <p className={styles.panelText}>
        {state.phase === 'result'
          ? '六爻已成，铜镜定象。动爻以朱砂微光标出。'
          : '点击起卦，三枚铜钱将在镜前抛起，初爻自下而生。'}
      </p>
    </section>
  )
}

function YaoRow({ line, lineIndex, active }: { line: YaoLine | undefined; lineIndex: number; active: boolean }) {
  return (
    <div className={styles.yaoRow} data-filled={line ? 'true' : 'false'} data-active={active ? 'true' : 'false'}>
      <span className={styles.yaoLabel}>{lineLabel(line, lineIndex)}</span>
      <span className={styles.yaoMark} data-type={line?.type ?? 'empty'} data-moving={line?.moving ? 'true' : 'false'}>
        <i />
        {line?.type === 'yin' && <i />}
      </span>
      <span className={styles.yaoMeta}>
        {line ? `${line.coinValues.join(' + ') || '定'}${line.moving ? ' · 动' : ''}` : '未显'}
      </span>
    </div>
  )
}

