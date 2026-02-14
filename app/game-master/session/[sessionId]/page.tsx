'use client'

import { useSession } from 'next-auth/react'
import { useRouter, useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { compareLeaderboardEntries } from '@/lib/scoring'

interface ProgressRow {
  userId: string
  userName: string
  userEmail: string | null
  score: number
  timeElapsed: number
  stageComplete: boolean
  quoteComplete: boolean
  placedCount: number
  phaseLabel: string
  lastSaved: string
}

interface SessionInfo {
  id: string
  difficulty: string
  status: string
  startedAt: string
  endedAt: string | null
  classGroup: { id: string; name: string; code: string }
}

export default function GameMasterSessionPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const sessionId = params?.sessionId as string

  const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null)
  const [progress, setProgress] = useState<ProgressRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [ending, setEnding] = useState(false)
  const [pausing, setPausing] = useState(false)
  const [sortBy, setSortBy] = useState<'score' | 'time'>('score')
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const loadProgress = async (silent = false) => {
    if (!sessionId) return
    if (!silent) {
      setLoading(true)
      setError(null)
    }
    try {
      const res = await fetch(`/api/game/session/${sessionId}/progress`)
      const data = await res.json()
      if (!res.ok) {
        if (!silent) setError(data.error || 'Failed to load progress')
        return
      }
      setSessionInfo(data.session)
      setProgress(data.progress ?? [])
      setLastUpdated(new Date())
    } catch {
      if (!silent) setError('Failed to load progress')
    } finally {
      if (!silent) setLoading(false)
    }
  }

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
      return
    }
    if (status === 'authenticated' && (session?.user?.role !== 'TEACHER' && session?.user?.role !== 'ADMIN')) {
      router.push('/student')
      return
    }
    loadProgress()
  }, [status, session, sessionId, router])

  useEffect(() => {
    if (!sessionInfo || sessionInfo.status !== 'ACTIVE') return
    const interval = setInterval(() => loadProgress(true), 10000)
    return () => clearInterval(interval)
  }, [sessionInfo?.id, sessionInfo?.status])

  const updateSessionStatus = async (newStatus: 'ACTIVE' | 'PAUSED' | 'COMPLETED') => {
    if (!sessionId) return
    if (newStatus === 'COMPLETED' && !confirm('End this game? Students will no longer be able to join or continue.')) return
    setEnding(newStatus === 'COMPLETED')
    setPausing(newStatus === 'PAUSED')
    try {
      const res = await fetch(`/api/game/session/${sessionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      const data = await res.json()
      if (!res.ok) {
        alert(data.error || 'Failed to update game')
        return
      }
      await loadProgress()
    } catch {
      alert('Something went wrong')
    } finally {
      setEnding(false)
      setPausing(false)
    }
  }

  const handleEndGame = () => updateSessionStatus('COMPLETED')
  const handlePause = () => updateSessionStatus('PAUSED')
  const handleResume = () => updateSessionStatus('ACTIVE')

  const sortedProgress = [...progress].sort((a, b) => {
    if (sortBy === 'score') return compareLeaderboardEntries(a, b)
    const byTime = a.timeElapsed - b.timeElapsed
    return byTime !== 0 ? byTime : b.score - a.score
  })

  const downloadLeaderboardCSV = () => {
    if (!sessionInfo || sortedProgress.length === 0) return
    const headers = ['Rank', 'Student Name', 'Email', 'Phase', 'Score', 'Time (MM:SS)', 'Completed', 'Last Saved']
    const rows = sortedProgress.map((row, i) => [
      i + 1,
      `"${(row.userName || '').replace(/"/g, '""')}"`,
      `"${(row.userEmail || '').replace(/"/g, '""')}"`,
      `"${(row.phaseLabel || '').replace(/"/g, '""')}"`,
      row.score,
      `"${Math.floor(row.timeElapsed / 60)}:${(row.timeElapsed % 60).toString().padStart(2, '0')}"`,
      row.quoteComplete ? 'Yes' : 'No',
      `"${new Date(row.lastSaved).toLocaleString()}"`,
    ])
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `leaderboard-${sessionInfo.classGroup.name.replace(/\s+/g, '-')}-${sessionId.slice(0, 8)}.csv`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner" />
      </div>
    )
  }

  if (error || !sessionInfo) {
    return (
      <main className="min-h-screen p-4 flex items-center justify-center">
        <div className="card max-w-md w-full text-center">
          <h1 className="text-xl font-bold text-gray-900 mb-2">Cannot load session</h1>
          <p className="text-gray-600 mb-6">{error || 'Not found'}</p>
          <Link href="/game-master" className="btn-primary">Back to Game Master</Link>
        </div>
      </main>
    )
  }

  const isActive = sessionInfo.status === 'ACTIVE'
  const shareableUrl = typeof window !== 'undefined' ? `${window.location.origin}/join/${sessionId}` : ''

  return (
    <main className="min-h-screen p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <Link href="/game-master" className="text-sm text-primary-600 hover:text-primary-700 mb-2 inline-block">
              ← Game Master
            </Link>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-gray-900">
              {sessionInfo.classGroup.name}
            </h1>
            <p className="text-gray-600">
              Difficulty: <strong>{sessionInfo.difficulty}</strong>
              {' · '}
              Status: <span className={isActive ? 'text-green-600 font-semibold' : 'text-gray-600'}>
                {sessionInfo.status}
              </span>
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            {sessionInfo.status === 'ACTIVE' && (
              <>
                <button
                  onClick={handlePause}
                  disabled={pausing}
                  className="btn-secondary"
                >
                  {pausing ? 'Pausing…' : 'Pause game'}
                </button>
                <a
                  href={shareableUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  Open share link
                </a>
                <button
                  onClick={handleEndGame}
                  disabled={ending}
                  className="btn-secondary border-red-300 text-red-700 hover:border-red-500 hover:bg-red-50"
                >
                  {ending ? 'Ending…' : 'End game'}
                </button>
              </>
            )}
            {sessionInfo.status === 'PAUSED' && (
              <>
                <button
                  onClick={handleResume}
                  disabled={pausing}
                  className="btn-primary"
                >
                  {pausing ? 'Resuming…' : 'Resume game'}
                </button>
                <button
                  onClick={handleEndGame}
                  disabled={ending}
                  className="btn-secondary border-red-300 text-red-700 hover:border-red-500 hover:bg-red-50"
                >
                  {ending ? 'Ending…' : 'End game'}
                </button>
              </>
            )}
          </div>
        </div>

        <div className="card mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-xl font-semibold">Leaderboard</h2>
              {sessionInfo.status === 'ACTIVE' && (
                <p className="text-sm text-gray-500 mt-0.5">
                  Auto-refreshing every 10s
                  {lastUpdated && ` · Last updated ${lastUpdated.toLocaleTimeString()}`}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setSortBy('score')}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                  sortBy === 'score' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700'
                }`}
              >
                By score
              </button>
              <button
                onClick={() => setSortBy('time')}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                  sortBy === 'time' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700'
                }`}
              >
                By time
              </button>
              <button
                onClick={downloadLeaderboardCSV}
                disabled={sortedProgress.length === 0}
                className="px-3 py-1.5 rounded-lg text-sm font-medium bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Download CSV
              </button>
            </div>
          </div>

          {sortedProgress.length === 0 ? (
            <p className="text-gray-500 py-8 text-center">No one has started yet. Share the game link with your class.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="py-2 pr-4">#</th>
                    <th className="py-2 pr-4">Student</th>
                    <th className="py-2 pr-4">Phase</th>
                    <th className="py-2 pr-4">Score</th>
                    <th className="py-2 pr-4">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedProgress.map((row, i) => (
                    <tr key={row.userId} className="border-b border-gray-100">
                      <td className="py-3 pr-4 font-medium text-gray-500">{i + 1}</td>
                      <td className="py-3 pr-4">
                        <div className="font-medium">{row.userName}</div>
                        {row.userEmail && <div className="text-xs text-gray-500">{row.userEmail}</div>}
                      </td>
                      <td className="py-3 pr-4">
                        <span className={row.quoteComplete ? 'text-green-600 font-medium' : ''}>
                          {row.phaseLabel}
                        </span>
                      </td>
                      <td className="py-3 pr-4 font-mono font-semibold">{row.score}</td>
                      <td className="py-3 pr-4">
                        {Math.floor(row.timeElapsed / 60)}:{(row.timeElapsed % 60).toString().padStart(2, '0')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="text-sm text-gray-500">
          Session started: {new Date(sessionInfo.startedAt).toLocaleString()}
          {sessionInfo.endedAt && ` · Ended: ${new Date(sessionInfo.endedAt).toLocaleString()}`}
        </div>
      </div>
    </main>
  )
}
