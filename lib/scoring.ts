/**
 * Central scoring logic for the puzzle game. Used by the game UI, save/complete APIs, and leaderboard.
 * Keeps score calculation consistent everywhere.
 */

/** Points awarded when the player correctly places one piece (stage or quote). */
export const SCORE_PER_CORRECT_PLACE = 10

/** Bonus when all 4 creativity stage pieces are placed. */
export const SCORE_STAGE_COMPLETE = 100

/** Bonus when the full quote puzzle is completed. */
export const SCORE_GAME_COMPLETE = 200

/** Upper bound for score validation (generous to cover any grid size). */
export const MAX_SCORE = 2000

/** Max time we accept (24h in seconds). */
export const MAX_TIME_ELAPSED = 86400

/**
 * Computes the minimum possible score for a completed game (no per-piece bonus).
 * Useful for validation: completed games must have at least this score.
 */
export function getMinCompletedScore(): number {
  return SCORE_STAGE_COMPLETE + SCORE_GAME_COMPLETE
}

/**
 * Clamps score to the valid range [0, MAX_SCORE].
 */
export function clampScore(score: number): number {
  const n = Number(score)
  if (Number.isNaN(n)) return 0
  return Math.max(0, Math.min(MAX_SCORE, Math.round(n)))
}

/**
 * Clamps time elapsed to [0, MAX_TIME_ELAPSED].
 */
export function clampTimeElapsed(seconds: number): number {
  const n = Number(seconds)
  if (Number.isNaN(n)) return 0
  return Math.max(0, Math.min(MAX_TIME_ELAPSED, Math.round(n)))
}

/**
 * Compare two leaderboard entries: higher score first; if same score, lower time first.
 */
export function compareLeaderboardEntries(
  a: { score: number; timeElapsed: number },
  b: { score: number; timeElapsed: number }
): number {
  if (b.score !== a.score) return b.score - a.score
  return a.timeElapsed - b.timeElapsed
}
