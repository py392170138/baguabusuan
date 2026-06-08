export type RitualPhase = 'entry' | 'idle' | 'casting' | 'hexagramReveal' | 'result'

export type YaoLine = {
  index: number
  type: 'yang' | 'yin'
  moving: boolean
  coinValues: number[]
}

export type HexagramRecord = {
  id: string
  name: string
  king_wen_index: number
  binary_index: number
  lines_bottom_to_top: number[]
  cell: {
    x: number
    y: number
    width: number
    height: number
    row: number
    col: number
  }
  uv: [number, number, number, number]
  uv_webgl: [number, number, number, number]
}

export type IChingState = {
  phase: RitualPhase
  lines: YaoLine[]
  pendingLines: YaoLine[]
  activeLineIndex: number
  currentHexagram: HexagramRecord | null
  changedHexagram: HexagramRecord | null
  mutualHexagram: HexagramRecord | null
  drawerOpen: boolean
  coinBurstToken: number
  jijiVisible: boolean
  plateHovered: boolean
  platePointer: { x: number; y: number }
  hoverWakeIntensity: number
}

export type IChingAction =
  | { type: 'ENTRY_DONE' }
  | { type: 'START_CAST'; pendingLines: YaoLine[] }
  | { type: 'REVEAL_NEXT_LINE' }
  | {
      type: 'HEXAGRAM_COMPLETE'
      currentHexagram: HexagramRecord
      changedHexagram: HexagramRecord
      mutualHexagram: HexagramRecord
    }
  | { type: 'TOGGLE_DRAWER' }
  | { type: 'SELECT_HEXAGRAM'; hexagram: HexagramRecord }
  | { type: 'SET_PLATE_HOVER'; hovered: boolean }
  | { type: 'SET_PLATE_POINTER'; x: number; y: number }
  | { type: 'RESET' }

export const initialIChingState: IChingState = {
  phase: 'entry',
  lines: [],
  pendingLines: [],
  activeLineIndex: -1,
  currentHexagram: null,
  changedHexagram: null,
  mutualHexagram: null,
  drawerOpen: false,
  coinBurstToken: 0,
  jijiVisible: false,
  plateHovered: false,
  platePointer: { x: 0.5, y: 0.5 },
  hoverWakeIntensity: 0,
}

export function ichingReducer(state: IChingState, action: IChingAction): IChingState {
  switch (action.type) {
    case 'ENTRY_DONE':
      return {
        ...state,
        phase: 'idle',
      }

    case 'START_CAST':
      return {
        ...state,
        phase: 'casting',
        lines: [],
        pendingLines: action.pendingLines,
        activeLineIndex: 0,
        currentHexagram: null,
        changedHexagram: null,
        mutualHexagram: null,
        drawerOpen: false,
        coinBurstToken: 0,
        jijiVisible: false,
        hoverWakeIntensity: state.plateHovered ? 1 : 0,
      }

    case 'REVEAL_NEXT_LINE': {
      const nextLine = state.pendingLines[state.lines.length]
      if (!nextLine) return state

      const nextLines = [...state.lines, nextLine]
      const complete = nextLines.length >= 6

      return {
        ...state,
        phase: complete ? 'hexagramReveal' : 'casting',
        lines: nextLines,
        activeLineIndex: complete ? -1 : nextLines.length,
        coinBurstToken: state.coinBurstToken + 1,
        jijiVisible: complete,
      }
    }

    case 'HEXAGRAM_COMPLETE':
      return {
        ...state,
        phase: 'result',
        currentHexagram: action.currentHexagram,
        changedHexagram: action.changedHexagram,
        mutualHexagram: action.mutualHexagram,
        activeLineIndex: -1,
        jijiVisible: true,
      }

    case 'TOGGLE_DRAWER':
      return {
        ...state,
        drawerOpen: !state.drawerOpen,
      }

    case 'SELECT_HEXAGRAM':
      return {
        ...state,
        phase: 'result',
        lines: action.hexagram.lines_bottom_to_top.map((value, index) => ({
          index,
          type: value === 1 ? 'yang' : 'yin',
          moving: false,
          coinValues: [],
        })),
        pendingLines: [],
        activeLineIndex: -1,
        currentHexagram: action.hexagram,
        changedHexagram: action.hexagram,
        mutualHexagram: action.hexagram,
        drawerOpen: false,
        jijiVisible: true,
      }

    case 'SET_PLATE_HOVER':
      return {
        ...state,
        plateHovered: action.hovered,
        hoverWakeIntensity: action.hovered ? 1 : 0,
      }

    case 'SET_PLATE_POINTER':
      return {
        ...state,
        platePointer: { x: action.x, y: action.y },
      }

    case 'RESET':
      // 重起一卦 — back to an interactive idle (skip the entry intro), clear the cast
      return {
        ...initialIChingState,
        phase: 'idle',
      }
  }
}

export function createCoinCastLines(): YaoLine[] {
  return Array.from({ length: 6 }, (_, index) => {
    const coinValues = Array.from({ length: 3 }, () => (Math.random() > 0.5 ? 3 : 2))
    const total = coinValues.reduce((sum, value) => sum + value, 0)

    return {
      index,
      type: total === 7 || total === 9 ? 'yang' : 'yin',
      moving: total === 6 || total === 9,
      coinValues,
    }
  })
}

export function lineToNumber(line: YaoLine): number {
  return line.type === 'yang' ? 1 : 0
}
