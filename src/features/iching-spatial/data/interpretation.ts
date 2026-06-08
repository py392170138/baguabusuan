import type { Trigram } from '../bagua'
import { lineLabel } from '../hexagrams'
import type { HexagramRecord, YaoLine } from '../state'
import type { HexagramText } from './hexagramTexts'

/**
 * Pure interpretation generators. These compose the 局势 / 关键 / 变化 / 行动 sections
 * from STRUCTURED inputs (the two trigrams, the hexagram summary/keywords, moving-line
 * positions, and 本卦→变卦). They never fabricate per-line 爻辞 — the 关键 section explains
 * each moving line by its POSITION (初/二/三/四/五/上 × yin/yang) instead.
 */

export type KeyPoint = { label: string; position: string; text: string }

export type Reading = {
  situation: string[]
  keyPoints: KeyPoint[]
  change: string[]
  action: string[]
}

// --- 五行 of each trigram nature, for the 局势 relationship flavor ---
const ELEMENT_OF: Record<string, '金' | '木' | '水' | '火' | '土'> = {
  天: '金', 泽: '金', 火: '火', 雷: '木', 风: '木', 水: '水', 山: '土', 地: '土',
}
const SHENG: Record<string, string> = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' } // 生
const KE: Record<string, string> = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' } // 克

function relate(upperEl: string, lowerEl: string): keyof typeof SITUATION_REL {
  const u = ELEMENT_OF[upperEl]
  const l = ELEMENT_OF[lowerEl]
  if (!u || !l) return '相杂'
  if (u === l) return '比和'
  if (SHENG[l] === u) return '下生上'
  if (SHENG[u] === l) return '上生下'
  if (KE[l] === u) return '下克上'
  if (KE[u] === l) return '上克下'
  return '相杂'
}

const SITUATION_REL = {
  比和: '上下同气相求，势同而相得，局面协调一致，宜借同心之势顺势而为。',
  下生上: '下卦生养上卦，根基滋养上行，内蓄而外发，宜厚培根本、顺势上达。',
  上生下: '上卦下济下卦，上能润下、资源下行，宜上下相济、推恩及下。',
  下克上: '下卦克制上卦，下有力而上受制，内动外阻，宜审势节制、以柔化刚。',
  上克下: '上卦克制下卦，上压而下承，盛中带制，宜防过亢、以谦自守。',
  相杂: '上下刚柔交错、其象多变，宜随时权衡、守中应变。',
} as const

// --- six-position semantics (index 0=初 … 5=上), base nuance × yin/yang ---
type PositionSemantics = { place: string; yang: string; yin: string }
const POSITION_SEMANTICS: PositionSemantics[] = [
  { place: '事之始、位最下',
    yang: '阳动于初：起步有力，宜潜藏蓄势、不可冒进。',
    yin: '阴动于初：根基未稳，宜静守观察、徐图渐进。' },
  { place: '下卦之中、得中之位',
    yang: '阳居中而动：内有主见、行事得中，利守正自处。',
    yin: '阴居中而动：柔顺得中，宜以静制动、以柔承事。' },
  { place: '下卦之极、多惧之位',
    yang: '阳动于三：过刚易危，进退之际宜谨慎自持。',
    yin: '阴动于三：处境不安、力有未逮，宜审时退守。' },
  { place: '近君之位、上卦之下',
    yang: '阳动近君：辅佐有为而位逼，宜谦退避嫌、谨守本分。',
    yin: '阴动近君：柔顺事上，宜顺承谨慎、不自专擅。' },
  { place: '上卦之中、君位尊位',
    yang: '阳居尊而动：刚中当位、号令得行，利于主事决断。',
    yin: '阴居尊而动：以柔居尊，宜虚心纳下、任贤而成。' },
  { place: '事之终、位最高',
    yang: '阳亢于上：事已极、势将反，宜知止知退、防亢龙之悔。',
    yin: '阴穷于上：物极当变，宜守成自省、顺势而转。' },
]

function firstWord(meaning: string): string {
  return meaning.split(/[·\s]+/).filter(Boolean)[0] ?? meaning
}

export function buildSituation(upper: Trigram, lower: Trigram, texts: HexagramText): string[] {
  const out: string[] = []
  out.push(`上为${upper.name}（${upper.element}），下为${lower.name}（${lower.element}）：${upper.meaning}于上，${lower.meaning}于下。`)
  if (texts.summary) out.push(texts.summary)
  out.push(SITUATION_REL[relate(upper.element, lower.element)])
  return out
}

export function buildKeyPoints(lines: YaoLine[]): KeyPoint[] {
  const moving = lines.filter((l) => l.moving)
  if (moving.length === 0) {
    return [{
      label: '无动爻',
      position: '本卦不变',
      text: '六爻皆静，以本卦卦义断之；事态相对稳定，宜守正、不宜妄动求变。',
    }]
  }
  return moving.map((line) => {
    const sem = POSITION_SEMANTICS[line.index] ?? POSITION_SEMANTICS[0]
    return {
      label: lineLabel(line, line.index),
      position: sem.place,
      text: line.type === 'yang' ? sem.yang : sem.yin,
    }
  })
}

export function buildChange(
  current: HexagramRecord,
  changed: HexagramRecord,
  movingCount: number,
): string[] {
  if (movingCount === 0) {
    return ['六爻皆静，本卦不变。', '当以本卦卦义为断，事态趋于稳定，宜守成固本、顺其常道。']
  }
  return [
    `动爻牵引，由本卦「${current.name}」转向变卦「${changed.name}」。`,
    `本卦为当下之象，变卦为发展之趋——事态正由「${current.name}」之局，向「${changed.name}」之势演化。`,
    '宜观此一转之机，顺其将变而预为之备，不必强留旧局。',
  ]
}

export function buildAction(
  texts: HexagramText,
  lines: YaoLine[],
  upper: Trigram,
  lower: Trigram,
): string[] {
  const moving = lines.filter((l) => l.moving).length
  const kw = texts.keywords.length ? texts.keywords.join('、') : `${firstWord(upper.meaning)}、${firstWord(lower.meaning)}`
  const out = [
    `宜：把握「${kw}」之机，守正而行、循势而进。`,
    '忌：骄矜冒进、违时强求、舍本逐末。',
  ]
  if (moving === 0) out.push('当下建议：六爻安静，宜守成固本、不必主动求变；稳中观察，待机而后动。')
  else if (moving >= 3) out.push('当下建议：动爻偏多、变数较大，宜抓主爻之要、删繁就简，先稳根本再图其变。')
  else out.push('当下建议：变在关键之处，宜就动爻所示之位用力，循序推进、勿求全功。')
  out.push('后续观察：留意局势是否如变卦所示演化，资源与人心是否稳固，再随时调整。')
  return out
}

export function buildReading(
  lines: YaoLine[],
  current: HexagramRecord,
  changed: HexagramRecord,
  upper: Trigram,
  lower: Trigram,
  texts: HexagramText,
): Reading {
  const movingCount = lines.filter((l) => l.moving).length
  return {
    situation: buildSituation(upper, lower, texts),
    keyPoints: buildKeyPoints(lines),
    change: buildChange(current, changed, movingCount),
    action: buildAction(texts, lines, upper, lower),
  }
}
