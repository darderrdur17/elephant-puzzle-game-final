import { describe, it, expect } from 'vitest'
import {
  clampScore,
  clampTimeElapsed,
  compareLeaderboardEntries,
  getMinCompletedScore,
  MAX_SCORE,
  MAX_TIME_ELAPSED,
  SCORE_STAGE_COMPLETE,
  SCORE_GAME_COMPLETE,
} from './scoring'

describe('scoring', () => {
  describe('getMinCompletedScore', () => {
    it('returns stage + game complete bonuses', () => {
      expect(getMinCompletedScore()).toBe(SCORE_STAGE_COMPLETE + SCORE_GAME_COMPLETE)
      expect(getMinCompletedScore()).toBe(300)
    })
  })

  describe('clampScore', () => {
    it('returns 0 for NaN', () => {
      expect(clampScore(NaN)).toBe(0)
      expect(clampScore(Number('x'))).toBe(0)
    })
    it('clamps to [0, MAX_SCORE]', () => {
      expect(clampScore(-10)).toBe(0)
      expect(clampScore(0)).toBe(0)
      expect(clampScore(100)).toBe(100)
      expect(clampScore(MAX_SCORE)).toBe(MAX_SCORE)
      expect(clampScore(MAX_SCORE + 100)).toBe(MAX_SCORE)
    })
    it('rounds to integer', () => {
      expect(clampScore(99.4)).toBe(99)
      expect(clampScore(99.6)).toBe(100)
    })
  })

  describe('clampTimeElapsed', () => {
    it('returns 0 for NaN', () => {
      expect(clampTimeElapsed(NaN)).toBe(0)
    })
    it('clamps to [0, MAX_TIME_ELAPSED]', () => {
      expect(clampTimeElapsed(-1)).toBe(0)
      expect(clampTimeElapsed(0)).toBe(0)
      expect(clampTimeElapsed(60)).toBe(60)
      expect(clampTimeElapsed(MAX_TIME_ELAPSED)).toBe(MAX_TIME_ELAPSED)
      expect(clampTimeElapsed(MAX_TIME_ELAPSED + 1)).toBe(MAX_TIME_ELAPSED)
    })
    it('rounds to integer', () => {
      expect(clampTimeElapsed(45.7)).toBe(46)
    })
  })

  describe('compareLeaderboardEntries', () => {
    it('sorts by score descending first', () => {
      expect(compareLeaderboardEntries({ score: 100, timeElapsed: 60 }, { score: 200, timeElapsed: 120 })).toBeGreaterThan(0)
      expect(compareLeaderboardEntries({ score: 200, timeElapsed: 120 }, { score: 100, timeElapsed: 60 })).toBeLessThan(0)
    })
    it('then by time ascending when scores equal', () => {
      expect(compareLeaderboardEntries({ score: 100, timeElapsed: 90 }, { score: 100, timeElapsed: 60 })).toBeGreaterThan(0)
      expect(compareLeaderboardEntries({ score: 100, timeElapsed: 60 }, { score: 100, timeElapsed: 90 })).toBeLessThan(0)
    })
    it('returns 0 when same score and time', () => {
      expect(compareLeaderboardEntries({ score: 100, timeElapsed: 60 }, { score: 100, timeElapsed: 60 })).toBe(0)
    })
  })
})
