import type { RitualPhase } from '../state'
import styles from '../IChingSpatialDemo.module.css'

type CastButtonProps = {
  phase: RitualPhase
  disabled: boolean
  drawerOpen: boolean
  onCast: () => void
}

export function CastButton({ phase, disabled, drawerOpen, onCast }: CastButtonProps) {
  const busy = phase === 'casting' || phase === 'hexagramReveal'

  return (
    <button
      type="button"
      className={styles.castButton}
      data-drawer-open={drawerOpen ? 'true' : 'false'}
      disabled={disabled || busy}
      onClick={onCast}
    >
      {busy ? '演算中' : '点击起卦'}
    </button>
  )
}
