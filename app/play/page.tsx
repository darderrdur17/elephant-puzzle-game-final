'use client'

import { Suspense, useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import PuzzleGame from '@/components/PuzzleGame'
import { Difficulty, CreativityStage, Quote } from '@/lib/puzzle-types'
import { getSoloState, clearSoloState } from '@/lib/solo-storage'

interface SavedGameState {
  placedIds: string[]
  timeElapsed: number
  score: number
  stageComplete: boolean
  quoteComplete: boolean
}

function PlayPageContent() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const urlSessionId = searchParams.get('session')

  const [gameStarted, setGameStarted] = useState(false)
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.MEDIUM)
  const [sessionId, setSessionId] = useState<string>('')
  const [userQuote, setUserQuote] = useState<Quote | undefined>()
  const [quoteText, setQuoteText] = useState('')
  const [quoteStage, setQuoteStage] = useState<CreativityStage>(CreativityStage.PREPARATION)
  const [showQuoteForm, setShowQuoteForm] = useState(true)
  const [savedState, setSavedState] = useState<SavedGameState | null>(null)
  const [sessionDifficulty, setSessionDifficulty] = useState<Difficulty | null>(null)
  const [sessionError, setSessionError] = useState<string | null>(null)
  const [loadingSession, setLoadingSession] = useState(!!urlSessionId)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    }
  }, [status, router])

  useEffect(() => {
    if (status !== 'authenticated') {
      setLoadingSession(false)
      return
    }
    if (!urlSessionId) {
      const solo = getSoloState()
      if (solo?.placedIds?.length) {
        const d = solo.difficulty as Difficulty
        if (['EASY', 'MEDIUM', 'HARD'].includes(d)) setDifficulty(d)
        setSavedState({
          placedIds: solo.placedIds,
          timeElapsed: solo.timeElapsed,
          score: solo.score,
          stageComplete: solo.stageComplete,
          quoteComplete: solo.quoteComplete,
        })
      }
      setLoadingSession(false)
      return
    }
    Promise.all([
      fetch(`/api/game/session/${urlSessionId}`).then((r) => r.json()),
      fetch(`/api/game/state?sessionId=${encodeURIComponent(urlSessionId)}`).then((r) => r.json()),
    ])
      .then(([sessionData, stateData]) => {
        if (sessionData.error) {
          setSessionError(sessionData.error)
          return
        }
        setSessionDifficulty((sessionData.difficulty as Difficulty) || Difficulty.MEDIUM)
        setDifficulty((sessionData.difficulty as Difficulty) || Difficulty.MEDIUM)
        if (stateData && stateData.placedIds && stateData.placedIds.length > 0) {
          setSavedState({
            placedIds: stateData.placedIds,
            timeElapsed: stateData.timeElapsed ?? 0,
            score: stateData.score ?? 0,
            stageComplete: !!stateData.stageComplete,
            quoteComplete: !!stateData.quoteComplete,
          })
        }
      })
      .catch(() => setSessionError('Could not load game.'))
      .finally(() => setLoadingSession(false))
  }, [status, urlSessionId])

  const handleStartGame = async (resume = false) => {
    const effectiveSessionId = urlSessionId || 'solo-' + Date.now()
    setSessionId(effectiveSessionId)

    if (sessionDifficulty) setDifficulty(sessionDifficulty)

    if (showQuoteForm && quoteText.trim() && !urlSessionId) {
      try {
        const response = await fetch('/api/quotes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: quoteText,
            stage: quoteStage,
            sessionId: effectiveSessionId,
          }),
        })
        const quote = await response.json()
        setUserQuote(quote)
      } catch (e) {
        console.error('Failed to submit quote:', e)
      }
    }

    if (resume && savedState) {
      setSavedState(savedState)
    } else {
      setSavedState(null)
      if (!urlSessionId) clearSoloState()
    }
    setGameStarted(true)
  }

  const handleGameComplete = async (time: number, score: number) => {
    if (!urlSessionId) clearSoloState()
    try {
      await fetch('/api/game/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: sessionId || urlSessionId,
          timeElapsed: time,
          score,
        }),
      })
    } catch (e) {
      console.error('Failed to save game results:', e)
    }
    const redirectTo = urlSessionId ? '/student' : '/dashboard'
    setTimeout(() => router.push(redirectTo), 3000)
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner" />
      </div>
    )
  }

  if (loadingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner" />
        <p className="ml-3 text-gray-600">Loading game…</p>
      </div>
    )
  }

  if (urlSessionId && sessionError) {
    return (
      <main className="min-h-screen p-4 flex items-center justify-center">
        <div className="card max-w-md w-full text-center">
          <h1 className="text-xl font-bold text-gray-900 mb-2">Cannot load game</h1>
          <p className="text-gray-600 mb-6">{sessionError}</p>
          <button onClick={() => router.push('/student')} className="btn-primary">Back to Student Dashboard</button>
        </div>
      </main>
    )
  }

  if (!gameStarted) {
    const isClassGame = !!urlSessionId
    return (
      <main className="min-h-screen p-4 flex items-center justify-center">
        <div className="card max-w-2xl w-full">
          <h1 className="text-3xl font-display font-bold text-center mb-6">
            {isClassGame ? 'Class game' : '🐘 Start Your Puzzle Journey'}
          </h1>

          {isClassGame && (
            <p className="text-center text-gray-600 mb-6">
              Difficulty: <strong>{difficulty}</strong>. Your progress will be saved automatically.
            </p>
          )}

          {!isClassGame && (
            <>
              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-3">Choose Difficulty</h2>
                <div className="grid grid-cols-3 gap-3">
                  {Object.values(Difficulty).map((diff) => (
                    <button
                      key={diff}
                      onClick={() => setDifficulty(diff as Difficulty)}
                      className={`py-4 px-4 rounded-lg border-2 font-semibold transition-all ${
                        difficulty === diff
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-gray-300 hover:border-primary-300'
                      }`}
                    >
                      <div className="text-2xl mb-1">
                        {diff === Difficulty.EASY && '🟢'}
                        {diff === Difficulty.MEDIUM && '🟡'}
                        {diff === Difficulty.HARD && '🔴'}
                      </div>
                      {diff}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-xl font-semibold">Add Your Quote (Optional)</h2>
                  <button
                    onClick={() => setShowQuoteForm(!showQuoteForm)}
                    className="text-sm text-primary-600 hover:text-primary-700"
                  >
                    {showQuoteForm ? 'Skip' : 'Add Quote'}
                  </button>
                </div>
                {showQuoteForm && (
                  <div className="space-y-3">
                    <textarea
                      value={quoteText}
                      onChange={(e) => setQuoteText(e.target.value)}
                      className="input-field min-h-[80px]"
                      placeholder="Enter a quote about creativity..."
                      maxLength={150}
                    />
                    <select
                      value={quoteStage}
                      onChange={(e) => setQuoteStage(e.target.value as CreativityStage)}
                      className="input-field"
                    >
                      <option value={CreativityStage.PREPARATION}>🔍 Preparation</option>
                      <option value={CreativityStage.INCUBATION}>💭 Incubation</option>
                      <option value={CreativityStage.ILLUMINATION}>💡 Illumination</option>
                      <option value={CreativityStage.VERIFICATION}>✅ Verification</option>
                    </select>
                  </div>
                )}
              </div>
            </>
          )}

          <div className="space-y-3">
            {savedState && savedState.placedIds.length > 0 && (
              <button
                onClick={() => handleStartGame(true)}
                className="btn-secondary w-full text-lg py-3"
              >
                Resume previous game ({savedState.placedIds.length} pieces placed)
              </button>
            )}
            <button
              onClick={() => handleStartGame(false)}
              className="btn-primary w-full text-xl py-4"
            >
              {savedState?.placedIds?.length ? 'Start over' : 'Start Puzzle 🧩'}
            </button>
          </div>

          <div className="mt-4 text-center">
            <button
              onClick={() => router.push(urlSessionId ? '/student' : '/dashboard')}
              className="text-gray-600 hover:text-gray-900"
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen min-h-[100dvh] p-2 sm:p-4">
      <div className="max-w-4xl mx-auto h-[calc(100dvh-6rem)] min-h-[400px] flex flex-col">
        <PuzzleGame
          difficulty={difficulty}
          sessionId={sessionId || urlSessionId || 'solo-' + Date.now()}
          userQuote={userQuote}
          onComplete={handleGameComplete}
          initialGameState={savedState || undefined}
        />
      </div>
    </main>
  )
}

export default function PlayPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner" />
      </div>
    }>
      <PlayPageContent />
    </Suspense>
  )
}
