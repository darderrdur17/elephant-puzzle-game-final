const SOLO_STORAGE_KEY = 'elephant-puzzle-solo'

export interface SoloGameState {
  difficulty: string
  placedIds: string[]
  timeElapsed: number
  score: number
  stageComplete: boolean
  quoteComplete: boolean
}

export function getSoloState(): SoloGameState | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(SOLO_STORAGE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw) as unknown
    if (!data || typeof data !== 'object' || !Array.isArray((data as SoloGameState).placedIds))
      return null
    const d = data as SoloGameState
    return {
      difficulty: typeof d.difficulty === 'string' ? d.difficulty : 'MEDIUM',
      placedIds: d.placedIds,
      timeElapsed: Number(d.timeElapsed) || 0,
      score: Number(d.score) || 0,
      stageComplete: !!d.stageComplete,
      quoteComplete: !!d.quoteComplete,
    }
  } catch {
    return null
  }
}

export function setSoloState(state: SoloGameState): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(SOLO_STORAGE_KEY, JSON.stringify(state))
  } catch {}
}

export function clearSoloState(): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.removeItem(SOLO_STORAGE_KEY)
  } catch {}
}
