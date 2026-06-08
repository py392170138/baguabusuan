// Eight trigrams — matches the gate placement baked into v7 bagua-ring.glb.
// binary is bottom-to-top (1 = yang solid, 0 = yin broken). angleDeg is clockwise from 12 o'clock.

export type Trigram = {
  key: string            // gate_<key> mesh name in the GLB
  name: string           // 卦名
  element: string        // 自然象
  meaning: string        // 一句卦义
  binary: string         // bottom-to-top
  angleDeg: number       // clock position (cw from top)
}

export const TRIGRAMS: Trigram[] = [
  { key: 'qian', name: '乾', element: '天', meaning: '刚健 · 创始', binary: '111', angleDeg: 0 },
  { key: 'xun', name: '巽', element: '风', meaning: '入也 · 顺随', binary: '011', angleDeg: 45 },
  { key: 'kan', name: '坎', element: '水', meaning: '险也 · 流动', binary: '010', angleDeg: 90 },
  { key: 'gen', name: '艮', element: '山', meaning: '止也 · 静守', binary: '001', angleDeg: 135 },
  { key: 'kun', name: '坤', element: '地', meaning: '柔顺 · 厚载', binary: '000', angleDeg: 180 },
  { key: 'zhen', name: '震', element: '雷', meaning: '动也 · 奋起', binary: '100', angleDeg: 225 },
  { key: 'li', name: '离', element: '火', meaning: '丽也 · 光明', binary: '101', angleDeg: 270 },
  { key: 'dui', name: '兑', element: '泽', meaning: '悦也 · 通达', binary: '110', angleDeg: 315 },
]

export const TRIGRAM_BY_KEY: Record<string, Trigram> = Object.fromEntries(
  TRIGRAMS.map((t) => [t.key, t]),
)

const BITS_TO_KEY: Record<string, string> = Object.fromEntries(
  TRIGRAMS.map((t) => [t.binary, t.key]),
)

/** Resolve a trigram key from any descendant object name (gate_/trigram_/label_<key>). */
export function gateKeyFromObjectName(name: string): string | null {
  const match = name.match(/(?:gate|trigram|label)_([a-z]+)/)
  if (match && TRIGRAM_BY_KEY[match[1]]) return match[1]
  return null
}

/** Lower + upper trigram gate keys for a hexagram given 6 lines bottom-to-top. */
export function gatesForHexagram(linesBottomToTop: number[]): { lower: string; upper: string } | null {
  if (linesBottomToTop.length < 6) return null
  const lower = linesBottomToTop.slice(0, 3).join('')
  const upper = linesBottomToTop.slice(3, 6).join('')
  const lk = BITS_TO_KEY[lower]
  const uk = BITS_TO_KEY[upper]
  if (!lk || !uk) return null
  return { lower: lk, upper: uk }
}
