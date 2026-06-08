import { ICHING_ASSETS } from './assets'
import type { HexagramRecord, YaoLine } from './state'
import { lineToNumber } from './state'

type HexagramMetadata = Record<string, HexagramRecord>

export async function loadHexagramRecords(): Promise<HexagramRecord[]> {
  const response = await fetch(ICHING_ASSETS.textures.hexagramMetadata)
  if (!response.ok) {
    throw new Error(`Failed to load hexagram metadata: ${response.status}`)
  }

  const metadata = (await response.json()) as HexagramMetadata
  return Object.values(metadata).sort((a, b) => a.king_wen_index - b.king_wen_index)
}

export function findHexagramByLines(records: HexagramRecord[], lines: number[]): HexagramRecord {
  const found = records.find((record) =>
    record.lines_bottom_to_top.every((value, index) => value === lines[index]),
  )

  return found ?? records[0]
}

export function resolveHexagramSet(records: HexagramRecord[], lines: YaoLine[]) {
  const baseLines = lines.map(lineToNumber)
  const changedLines = lines.map((line) => (line.moving ? 1 - lineToNumber(line) : lineToNumber(line)))
  const mutualLines = [baseLines[1], baseLines[2], baseLines[3], baseLines[2], baseLines[3], baseLines[4]]

  return {
    currentHexagram: findHexagramByLines(records, baseLines),
    changedHexagram: findHexagramByLines(records, changedLines),
    mutualHexagram: findHexagramByLines(records, mutualLines),
  }
}

export function getHexagramGlyphStyle(record: HexagramRecord) {
  const x = record.cell.col === 0 ? 0 : (record.cell.col / 7) * 100
  const y = record.cell.row === 0 ? 0 : (record.cell.row / 7) * 100

  return {
    backgroundImage: `url(${ICHING_ASSETS.textures.hexagramAtlas})`,
    backgroundPosition: `${x}% ${y}%`,
    backgroundSize: '800% 800%',
  }
}

export function lineLabel(line: YaoLine | undefined, displayIndex: number): string {
  const positions = ['初', '二', '三', '四', '五', '上']
  if (!line) {
    return `${positions[displayIndex] ?? ''}爻`
  }

  const prefix = line.type === 'yang' ? '九' : '六'
  if (line.index === 0) return `初${prefix}`
  if (line.index === 5) return `上${prefix}`
  return `${prefix}${positions[line.index]}`
}
