import type { CSSProperties } from 'react'
import { getHexagramGlyphStyle } from '../hexagrams'
import type { HexagramRecord } from '../state'
import styles from '../IChingSpatialDemo.module.css'

type HexagramGlyphProps = {
  record: HexagramRecord | null
  size?: 'small' | 'medium' | 'large'
}

export function HexagramGlyph({ record, size = 'medium' }: HexagramGlyphProps) {
  const style = record ? (getHexagramGlyphStyle(record) as CSSProperties) : undefined

  return (
    <span className={styles.hexagramGlyph} data-size={size} style={style} aria-hidden="true">
      {!record && <span className={styles.emptyGlyph}>--</span>}
    </span>
  )
}

