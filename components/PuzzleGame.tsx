'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { PuzzlePiece, Difficulty, CreativityStage, Quote, FAMOUS_QUOTES } from '@/lib/puzzle-types'
import { SCORE_PER_CORRECT_PLACE, SCORE_STAGE_COMPLETE, SCORE_GAME_COMPLETE } from '@/lib/scoring'
import { setSoloState } from '@/lib/solo-storage'
import { PuzzleGenerator } from '@/lib/puzzle-generator'
import PuzzlePieceComponent from './PuzzlePiece'
import PuzzleBoard from './PuzzleBoard'
import GameHUD from './GameHUD'

export interface InitialGameState {
  placedIds: string[]
  timeElapsed: number
  score: number
  stageComplete: boolean
  quoteComplete: boolean
}

interface PuzzleGameProps {
  difficulty: Difficulty
  sessionId: string
  userQuote?: Quote
  onComplete: (time: number, score: number) => void
  initialGameState?: InitialGameState
}

export default function PuzzleGame({
  difficulty,
  sessionId,
  userQuote,
  onComplete,
  initialGameState,
}: PuzzleGameProps) {
  const [stagePieces, setStagePieces] = useState<PuzzlePiece[]>([])
  const [quotePieces, setQuotePieces] = useState<PuzzlePiece[]>([])
  const [stageComplete, setStageComplete] = useState(false)
  const [gameComplete, setGameComplete] = useState(false)
  const [timeElapsed, setTimeElapsed] = useState(0)
  const [score, setScore] = useState(0)
  const [draggedPiece, setDraggedPiece] = useState<string | null>(null)
  const [initialized, setInitialized] = useState(false)

  const timerRef = useRef<NodeJS.Timeout>()
  const saveTimeoutRef = useRef<NodeJS.Timeout>()
  const containerRef = useRef<HTMLDivElement>(null)
  const saveStateRef = useRef<() => void>(() => {})
  const isClassGame = !sessionId.startsWith('solo-')

  const applyPlacedIds = useCallback((pieces: PuzzlePiece[], placedIds: string[]): PuzzlePiece[] => {
    const set = new Set(placedIds)
    return pieces.map((p) =>
      set.has(p.id)
        ? { ...p, isPlaced: true, position: { ...p.correctPosition } }
        : p
    )
  }, [])

  const saveState = useCallback(() => {
    const placedIds = [
      ...stagePieces.filter((p) => p.isPlaced).map((p) => p.id),
      ...quotePieces.filter((p) => p.isPlaced).map((p) => p.id),
    ]
    const quoteComplete = quotePieces.length > 0 && quotePieces.every((p) => p.isPlaced)

    if (isClassGame && sessionId) {
      fetch('/api/game/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          placedIds,
          timeElapsed,
          score,
          stageComplete,
          quoteComplete,
        }),
      }).catch((e) => console.error('Save state failed:', e))
    } else {
      setSoloState({
        difficulty,
        placedIds,
        timeElapsed,
        score,
        stageComplete,
        quoteComplete,
      })
    }
  }, [isClassGame, sessionId, difficulty, stagePieces, quotePieces, timeElapsed, score, stageComplete])

  saveStateRef.current = saveState

  useEffect(() => {
    const onLeave = () => saveStateRef.current()
    window.addEventListener('pagehide', onLeave)
    return () => window.removeEventListener('pagehide', onLeave)
  }, [])

  useEffect(() => {
    if (!containerRef.current) return

    const rect = containerRef.current.getBoundingClientRect()
    const width = Math.min(rect.width, 600)
    const height = Math.min(rect.height, 600)
    const generator = new PuzzleGenerator(difficulty, width, height)

    let stages = generator.generateStagePieces()
    if (initialGameState?.placedIds?.length) {
      stages = applyPlacedIds(stages, initialGameState.placedIds)
    }
    setStagePieces(stages)

    if (initialGameState) {
      setTimeElapsed(initialGameState.timeElapsed ?? 0)
      setScore(initialGameState.score ?? 0)
      setStageComplete(!!initialGameState.stageComplete)
    }

    setInitialized(true)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [difficulty])

  useEffect(() => {
    if (!initialized || !initialGameState?.stageComplete) return
    loadQuotePieces().then((quotes) => {
      if (!quotes?.length || !containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const w = Math.min(rect.width, 600)
      const h = Math.min(rect.height, 600)
      const gen = new PuzzleGenerator(difficulty, w, h)
      let pieces = gen.generateQuotePieces(quotes)
      if (initialGameState.placedIds?.length) {
        pieces = applyPlacedIds(pieces, initialGameState.placedIds)
      }
      setQuotePieces(pieces)
      if (initialGameState.quoteComplete) {
        const allPlaced = pieces.every((p) => p.isPlaced)
        if (allPlaced) {
          setGameComplete(true)
          const savedScore = initialGameState.score ?? 0
          setScore(savedScore)
          setTimeout(() => onComplete(initialGameState.timeElapsed ?? 0, savedScore), 500)
        }
      }
    })
  }, [initialized, initialGameState?.stageComplete])

  useEffect(() => {
    if (stageComplete && quotePieces.length === 0 && !initialGameState?.stageComplete) {
      loadQuotePieces()
    }
  }, [stageComplete])

  useEffect(() => {
    const allStagesPlaced = stagePieces.every((p) => p.isPlaced)
    if (allStagesPlaced && stagePieces.length > 0 && !stageComplete) {
      setStageComplete(true)
      setScore((prev) => prev + SCORE_STAGE_COMPLETE)
      playSuccessSound()
    }
  }, [stagePieces])

  useEffect(() => {
    const allQuotesPlaced = quotePieces.every((p) => p.isPlaced)
    if (allQuotesPlaced && quotePieces.length > 0 && !gameComplete) {
      setGameComplete(true)
      if (timerRef.current) clearInterval(timerRef.current)
      const finalScore = score + SCORE_GAME_COMPLETE
      setScore(finalScore)
      playSuccessSound()
      setTimeout(() => onComplete(timeElapsed, finalScore), 1000)
    }
  }, [quotePieces])

  useEffect(() => {
    if (!initialized || gameComplete) return
    timerRef.current = setInterval(() => setTimeElapsed((prev) => prev + 1), 1000)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [initialized, gameComplete])

  useEffect(() => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current)
    saveTimeoutRef.current = setTimeout(saveState, 3000)
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current)
    }
  }, [stagePieces, quotePieces, timeElapsed, score, stageComplete, saveState])

  const loadQuotePieces = async (): Promise<Quote[]> => {
    try {
      const response = await fetch(`/api/quotes?sessionId=${encodeURIComponent(sessionId)}`)
      const data = await response.json()
      let quotes: Quote[] = Array.isArray(data) ? data : []
      if (quotes.length === 0) {
        quotes = Object.values(FAMOUS_QUOTES).flat().slice(0, 8)
      }
      if (containerRef.current && quotes.length > 0) {
        const rect = containerRef.current.getBoundingClientRect()
        const width = Math.min(rect.width, 600)
        const height = Math.min(rect.height, 600)
        const generator = new PuzzleGenerator(difficulty, width, height)
        const pieces = generator.generateQuotePieces(quotes)
        setQuotePieces(pieces)
      }
      return quotes
    } catch (e) {
      console.error('Failed to load quotes:', e)
      const fallback = Object.values(FAMOUS_QUOTES).flat().slice(0, 8)
      if (containerRef.current && fallback.length > 0) {
        const rect = containerRef.current.getBoundingClientRect()
        const w = Math.min(rect.width, 600)
        const h = Math.min(rect.height, 600)
        setQuotePieces(new PuzzleGenerator(difficulty, w, h).generateQuotePieces(fallback))
      }
      return fallback
    }
  }

  const handlePieceDragStart = (pieceId: string) => {
    setDraggedPiece(pieceId)
  }

  const handlePieceDragEnd = (pieceId: string, position: { x: number; y: number }) => {
    const updatePieces = (pieces: PuzzlePiece[]) => {
      return pieces.map((piece) => {
        if (piece.id !== pieceId) return piece
        const snappedPosition = PuzzleGenerator.snapPieceToGrid(piece, position)
        const isCorrect = PuzzleGenerator.checkPiecePlacement(piece, position)
        if (isCorrect && !piece.isPlaced) {
          setScore((prev) => prev + SCORE_PER_CORRECT_PLACE)
          playSnapSound()
        }
        return { ...piece, position: snappedPosition, isPlaced: isCorrect }
      })
    }
    if (pieceId.startsWith('stage-')) {
      setStagePieces(updatePieces)
    } else {
      setQuotePieces(updatePieces)
    }
    setDraggedPiece(null)
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current)
    saveTimeoutRef.current = setTimeout(saveState, 500)
  }

  const playSnapSound = () => {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      const ctx = new Ctx()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.frequency.value = 800
      gain.gain.value = 0.1
      osc.start()
      osc.stop(ctx.currentTime + 0.1)
    } catch {}
  }

  const playSuccessSound = () => {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      const ctx = new Ctx()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.frequency.value = 1200
      gain.gain.value = 0.15
      osc.start()
      osc.stop(ctx.currentTime + 0.3)
    } catch {}
  }

  const currentPieces = stageComplete ? [...stagePieces, ...quotePieces] : stagePieces

  return (
    <div className="flex flex-col h-full">
      <GameHUD
        timeElapsed={timeElapsed}
        score={score}
        stageComplete={stageComplete}
        totalPieces={currentPieces.length}
        placedPieces={currentPieces.filter((p) => p.isPlaced).length}
      />

      <div
        ref={containerRef}
        className="flex-1 relative overflow-hidden bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg border-4 border-white shadow-inner"
      >
        <PuzzleBoard pieces={currentPieces} />

        {currentPieces.map((piece) => (
          <PuzzlePieceComponent
            key={piece.id}
            piece={piece}
            onDragStart={handlePieceDragStart}
            onDragEnd={handlePieceDragEnd}
            isDragging={draggedPiece === piece.id}
          />
        ))}

        {gameComplete && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 animate-slide-in z-50">
            <div className="card text-center max-w-2xl mx-4">
              <h2 className="text-3xl font-bold mb-4">🎉 Puzzle Complete!</h2>
              <div className="relative w-full h-64 mb-4 rounded-lg overflow-hidden">
                <img
                  src="/images/elephant-complete.png"
                  alt="Complete elephant with creativity stages"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="space-y-2">
                <p className="text-xl mb-2">
                  Time: {Math.floor(timeElapsed / 60)}:{(timeElapsed % 60).toString().padStart(2, '0')}
                </p>
                <p className="text-xl mb-4">Score: {score}</p>
                <p className="text-gray-600 italic">&quot;Creativity flows through all four stages!&quot;</p>
              </div>
            </div>
          </div>
        )}

        {!stageComplete && (
          <div className="absolute bottom-4 left-4 right-4 bg-white bg-opacity-90 p-3 rounded-lg shadow-lg">
            <p className="text-sm text-center font-semibold text-gray-700">
              🔍 First, place all 4 creativity stage pieces to unlock the quotes!
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
