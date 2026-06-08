import styles from '../IChingSpatialDemo.module.css'

type YaoGlyphProps = {
  // 6 line values bottom-to-top: 1 = yang (solid), 0 = yin (broken)
  lines: number[] | null
  size?: 'small' | 'medium' | 'large' | 'hero'
  moving?: number[] // optional indices (bottom-to-top) of moving lines to mark in cinnabar
}

/** Renders a hexagram as a crisp stack of six gold yao bars (top line first). */
export function YaoGlyph({ lines, size = 'medium', moving }: YaoGlyphProps) {
  if (!lines || lines.length < 6) {
    return (
      <span className={styles.yaoGlyph} data-size={size} aria-hidden="true">
        <span className={styles.yaoGlyphEmpty}>—</span>
      </span>
    )
  }
  return (
    <span className={styles.yaoGlyph} data-size={size} aria-hidden="true">
      {[5, 4, 3, 2, 1, 0].map((i) => (
        <span
          key={i}
          className={styles.yaoGlyphLine}
          data-type={lines[i] === 1 ? 'yang' : 'yin'}
          data-moving={moving?.includes(i) ? 'true' : 'false'}
        >
          <i />
          {lines[i] === 0 && <i />}
        </span>
      ))}
    </span>
  )
}
