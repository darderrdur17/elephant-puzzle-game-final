'use client'

import { useSession } from 'next-auth/react'
import { useRouter, useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'

interface SessionInfo {
  id: string
  difficulty: string
  status: string
  classGroup: { id: string; name: string; code: string }
  canJoin: boolean
}

interface LeaderboardEntry {
  userName: string
  score: number
  timeElapsed: number
  quoteComplete: boolean
}

export default function JoinGamePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const sessionId = params?.sessionId as string
  const [info, setInfo] = useState<SessionInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push(`/auth/signin?callbackUrl=${encodeURIComponent(`/join/${sessionId}`)}`)
      return
    }
    if (status === 'authenticated' && sessionId) {
      fetch(`/api/game/session/${sessionId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.error) {
            setError(data.error === 'Game session not found' ? 'This game link is invalid or has ended.' : data.error)
            return
          }
          setInfo(data)
        })
        .catch(() => setError('Could not load game.'))
        .finally(() => setLoading(false))
    }
  }, [status, sessionId, router])

  useEffect(() => {
    if (!sessionId || !info?.canJoin || info.status !== 'ACTIVE') return
    fetch(`/api/game/session/${sessionId}/leaderboard`)
      .then((res) => res.json())
      .then((data) => {
        if (data.entries) setLeaderboard(data.entries)
      })
      .catch(() => {})
  }, [sessionId, info?.canJoin, info?.status])

  const goToPlay = () => {
    router.push(`/play?session=${sessionId}`)
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner" />
      </div>
    )
  }

  if (error || !info) {
    return (
      <main className="min-h-screen p-4 flex items-center justify-center">
        <div className="card max-w-md w-full text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Cannot join game</h1>
          <p className="text-gray-600 mb-6">{error || 'Session not found.'}</p>
          <Link href="/student" className="btn-primary">Back to Student Dashboard</Link>
        </div>
      </main>
    )
  }

  if (!info.canJoin) {
    return (
      <main className="min-h-screen p-4 flex items-center justify-center">
        <div className="card max-w-md w-full text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Join the class first</h1>
          <p className="text-gray-600 mb-4">
            This game is for <strong>{info.classGroup.name}</strong>. Join the class with code <span className="font-mono font-bold">{info.classGroup.code}</span> to play.
          </p>
          <Link href="/student" className="btn-primary">Go to Student Dashboard to join class</Link>
        </div>
      </main>
    )
  }

  if (info.status !== 'ACTIVE') {
    const isPaused = info.status === 'PAUSED'
    return (
      <main className="min-h-screen p-4 flex items-center justify-center">
        <div className="card max-w-md w-full text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            {isPaused ? 'Game paused' : 'Game ended'}
          </h1>
          <p className="text-gray-600 mb-6">
            {isPaused
              ? 'The teacher has paused this game. Check back later or ask them to resume.'
              : 'This game has ended. You can no longer join or continue.'}
          </p>
          <Link href="/student" className="btn-primary">Back to Student Dashboard</Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen p-4 flex items-center justify-center">
      <div className="card max-w-md w-full">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Join game</h1>
          <p className="text-gray-600 mb-2">
            <strong>{info.classGroup.name}</strong> · Difficulty: {info.difficulty}
          </p>
          <p className="text-sm text-gray-500">Your progress will be saved so you can resume later.</p>
        </div>

        {leaderboard.length > 0 && (
          <div className="mb-6 p-3 bg-gray-50 rounded-lg">
            <h2 className="text-sm font-semibold text-gray-700 mb-2">Top scores</h2>
            <ul className="space-y-1 text-sm">
              {leaderboard.slice(0, 5).map((e, i) => (
                <li key={i} className="flex justify-between">
                  <span>{e.userName}</span>
                  <span className="font-mono font-medium">{e.score} pts</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <button onClick={goToPlay} className="btn-primary w-full text-lg py-4 tap-target">
          Play now 🧩
        </button>
        <Link href="/student" className="block mt-4 text-center text-gray-600 hover:text-gray-900">Cancel</Link>
      </div>
    </main>
  )
}
