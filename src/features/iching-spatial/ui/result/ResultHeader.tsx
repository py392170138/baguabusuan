import type { HexagramRecord } from '../../state'
import styles from './result.module.css'

type Props = {
  hexagram: HexagramRecord
  trigramLabel: string
  onBack: () => void
  onRecast: () => void
}

export function ResultHeader({ hexagram, trigramLabel, onBack, onRecast }: Props) {
  return (
    <header className={styles.header}>
      <button type="button" className={`${styles.ghostBtn} ${styles.backBtn}`} onClick={onBack}>
        ← 返回起卦
      </button>
      <div className={styles.headerCenter}>
        <div className={styles.headerTitle}>解卦 · {hexagram.name}</div>
        <div className={styles.headerSub}>{trigramLabel}</div>
      </div>
      <button type="button" className={`${styles.ghostBtn} ${styles.recastBtn}`} onClick={onRecast}>
        重起一卦
      </button>
    </header>
  )
}
