import { describe, it, expect } from 'vitest'
import { DIFFICULTY_CONFIG, CreativityStage, Difficulty, STAGE_INFO } from './puzzle-types'

describe('puzzle-types', () => {
  describe('DIFFICULTY_CONFIG', () => {
    it('has EASY, MEDIUM, HARD with stageGridSize 2', () => {
      expect(DIFFICULTY_CONFIG.EASY.stageGridSize).toBe(2)
      expect(DIFFICULTY_CONFIG.MEDIUM.stageGridSize).toBe(2)
      expect(DIFFICULTY_CONFIG.HARD.stageGridSize).toBe(2)
    })
    it('has increasing quote grid sizes', () => {
      expect(DIFFICULTY_CONFIG.EASY.quoteGridSize).toBe(3)
      expect(DIFFICULTY_CONFIG.MEDIUM.quoteGridSize).toBe(4)
      expect(DIFFICULTY_CONFIG.HARD.quoteGridSize).toBe(5)
    })
    it('has decreasing piece sizes', () => {
      expect(DIFFICULTY_CONFIG.EASY.pieceSize).toBe(120)
      expect(DIFFICULTY_CONFIG.MEDIUM.pieceSize).toBe(100)
      expect(DIFFICULTY_CONFIG.HARD.pieceSize).toBe(80)
    })
  })

  describe('CreativityStage', () => {
    it('has four stages', () => {
      expect(Object.values(CreativityStage)).toHaveLength(4)
      expect(CreativityStage.PREPARATION).toBe('PREPARATION')
      expect(CreativityStage.INCUBATION).toBe('INCUBATION')
      expect(CreativityStage.ILLUMINATION).toBe('ILLUMINATION')
      expect(CreativityStage.VERIFICATION).toBe('VERIFICATION')
    })
  })

  describe('Difficulty', () => {
    it('has EASY, MEDIUM, HARD', () => {
      expect(Object.values(Difficulty)).toEqual(['EASY', 'MEDIUM', 'HARD'])
    })
  })

  describe('STAGE_INFO', () => {
    it('has info for each CreativityStage', () => {
      for (const stage of Object.values(CreativityStage)) {
        expect(STAGE_INFO[stage]).toBeDefined()
        expect(STAGE_INFO[stage].emoji).toBeDefined()
        expect(STAGE_INFO[stage].color).toBeDefined()
        expect(STAGE_INFO[stage].description).toBeDefined()
      }
    })
  })
})
