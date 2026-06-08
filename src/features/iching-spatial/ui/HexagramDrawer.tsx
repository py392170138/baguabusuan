import type { HexagramRecord } from '../state'
import styles from '../IChingSpatialDemo.module.css'
import { HexagramGlyph } from './HexagramGlyph'

type HexagramDrawerProps = {
  open: boolean
  hexagrams: HexagramRecord[]
  currentHexagram: HexagramRecord | null
  onToggle: () => void
  onSelect: (hexagram: HexagramRecord) => void
}

export function HexagramDrawer({ open, hexagrams, currentHexagram, onToggle, onSelect }: HexagramDrawerProps) {
  return (
    <section className={styles.hexagramDrawer} data-open={open ? 'true' : 'false'} aria-label="六十四卦抽屉">
      <button type="button" className={styles.drawerHandle} onClick={onToggle} aria-expanded={open}>
        <span>⌃</span>
        六十四卦
      </button>
      <div className={styles.hexagramGrid}>
        {hexagrams.map((hexagram) => (
          <button
            key={hexagram.id}
            type="button"
            className={styles.hexagramCell}
            data-current={hexagram.id === currentHexagram?.id ? 'true' : 'false'}
            onClick={() => onSelect(hexagram)}
          >
            <HexagramGlyph record={hexagram} size="small" />
            <span>{hexagram.name}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

