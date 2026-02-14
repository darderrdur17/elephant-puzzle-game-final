'use client'

import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'

interface ClassGroup {
  id: string
  name: string
  code: string
  _count: { users: number }
}

interface GameSessionRow {
  id: string
  difficulty: string
  status: string
  startedAt: string
  classGroup: { id: string; name: string; code: string }
  _count: { gameStates: number }
}

export default function GameMasterPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [classGroups, setClassGroups] = useState<ClassGroup[]>([])
  const [gameSessions, setGameSessions] = useState<GameSessionRow[]>([])
  const [loading, setLoading] = useState(true)
  const [startingFor, setStartingFor] = useState<string | null>(null)
  const [difficulty, setDifficulty] = useState<'EASY' | 'MEDIUM' | 'HARD'>('MEDIUM')
  const [shareableUrl, setShareableUrl] = useState<string | null>(null)
  const [shareableSessionId, setShareableSessionId] = useState<string | null>(null)
  const [selectedClassId, setSelectedClassId] = useState<string>('')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    } else if (status === 'authenticated') {
      if (session?.user?.role !== 'TEACHER' && session?.user?.role !== 'ADMIN') {
        router.push('/student')
        return
      }
      loadClassGroups()
      loadGameSessions()
    }
  }, [status, session, router])

  const loadClassGroups = async () => {
    try {
      const response = await fetch('/api/classes')
      const data = await response.json()
      const list = Array.isArray(data) ? data : []
      setClassGroups(list)
      if (list.length > 0 && !selectedClassId) setSelectedClassId(list[0].id)
    } catch {
      setClassGroups([])
    } finally {
      setLoading(false)
    }
  }

  const loadGameSessions = async () => {
    try {
      const response = await fetch('/api/game/sessions')
      const data = await response.json()
      setGameSessions(Array.isArray(data) ? data : [])
    } catch {
      setGameSessions([])
    }
  }

  const handleStartGame = async (classGroupId: string) => {
    setStartingFor(classGroupId)
    try {
      const response = await fetch('/api/game/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ classGroupId, difficulty }),
      })
      const data = await response.json()
      if (!response.ok) {
        alert(data.error || 'Failed to start game')
        return
      }
      setShareableUrl(data.shareableUrl)
      setShareableSessionId(data.sessionId)
      loadGameSessions()
    } catch {
      alert('Something went wrong')
    } finally {
      setStartingFor(null)
    }
  }

  const copyLink = () => {
    if (shareableUrl) {
      navigator.clipboard.writeText(shareableUrl)
      alert('Link copied! Share it with your students.')
    }
  }

  const closeShareModal = () => {
    setShareableUrl(null)
    setShareableSessionId(null)
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner" />
      </div>
    )
  }

  return (
    <main className="min-h-screen p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-gray-900">
              Game Master Dashboard 🎮
            </h1>
            <p className="text-gray-600 mt-1">Welcome, {session?.user?.name}</p>
          </div>
          <div className="flex gap-2">
            <Link href="/" className="btn-secondary">Home</Link>
            <button onClick={() => signOut()} className="btn-secondary">Sign Out</button>
          </div>
        </div>

        {/* Create new game session */}
        <div className="card mb-8 border-2 border-primary-200 bg-primary-50/30">
          <h2 className="text-xl font-semibold mb-2">Create new game session</h2>
          <p className="text-gray-600 text-sm mb-4">
            Select a class and difficulty, then create a session. Share the link with your students so they can join and play.
          </p>
          {classGroups.length === 0 ? (
            <div className="py-6 text-center text-gray-600">
              <p className="mb-4">Create a class first to start a game session.</p>
              <Link href="/class/create" className="btn-primary">Create a class</Link>
            </div>
          ) : (
            <>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Class</label>
                <select
                  value={selectedClassId || classGroups[0]?.id}
                  onChange={(e) => setSelectedClassId(e.target.value)}
                  className="input-field max-w-md"
                >
                  {classGroups.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} (Code: {c.code} · {c._count.users} students)
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty</label>
                <div className="flex gap-2">
                  {(['EASY', 'MEDIUM', 'HARD'] as const).map((d) => (
                    <button
                      key={d}
                      onClick={() => setDifficulty(d)}
                      className={`px-4 py-2 rounded-lg border-2 font-medium ${
                        difficulty === d ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-300'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
              <button
                onClick={() => handleStartGame(selectedClassId || classGroups[0]?.id)}
                disabled={!!startingFor}
                className="btn-primary tap-target"
              >
                {startingFor ? 'Creating…' : 'Create session & get link'}
              </button>
            </>
          )}
        </div>

        <div className="card">
          <h2 className="text-2xl font-semibold mb-4">My classes</h2>
          {classGroups.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p className="mb-4">No classes yet.</p>
              <Link href="/class/create" className="btn-primary">Create a class</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {classGroups.map((c) => (
                <div
                  key={c.id}
                  className="border-2 border-gray-200 rounded-lg p-4 flex flex-col"
                >
                  <h3 className="font-semibold text-lg">{c.name}</h3>
                  <p className="text-sm text-gray-600">Code: <span className="font-mono font-bold">{c.code}</span> · {c._count.users} students</p>
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => handleStartGame(c.id)}
                      disabled={!!startingFor}
                      className="btn-primary flex-1 tap-target"
                    >
                      {startingFor === c.id ? 'Creating…' : 'New session'}
                    </button>
                    <Link href={`/class/${c.id}`} className="btn-secondary tap-target">View</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {gameSessions.length > 0 && (
          <div className="card mt-6">
            <h2 className="text-xl font-semibold mb-4">Recent game sessions</h2>
            <ul className="space-y-2">
              {gameSessions.slice(0, 10).map((gs) => (
                <li key={gs.id} className="flex flex-wrap items-center justify-between gap-2 py-2 border-b border-gray-100 last:border-0">
                  <span className="font-medium">{gs.classGroup.name}</span>
                  <span className="text-sm text-gray-500">
                    {gs.difficulty} · {gs._count.gameStates} played · {gs.status}
                  </span>
                  <Link
                    href={`/game-master/session/${gs.id}`}
                    className="text-primary-600 hover:text-primary-700 font-medium text-sm"
                  >
                    View progress →
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-4">
          <Link href="/class/create" className="btn-secondary">Create new class</Link>
          <Link href="/game-master/quotes" className="btn-secondary">Manage famous quotes</Link>
          <Link href="/play" className="btn-secondary">Play solo (practice)</Link>
        </div>
      </div>

      {shareableUrl && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="card max-w-lg w-full">
            <h2 className="text-2xl font-bold mb-2">Share this game link</h2>
            <p className="text-gray-600 mb-4">Students open this link to join the game. Their progress will be saved.</p>
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                readOnly
                value={shareableUrl}
                className="input-field flex-1 font-mono text-sm"
              />
              <button onClick={copyLink} className="btn-primary whitespace-nowrap">Copy link</button>
            </div>
            <p className="text-sm text-gray-500 mb-4">
              Or share the session ID: <span className="font-mono font-bold">{shareableSessionId}</span>
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href={`/game-master/session/${shareableSessionId}`}
                className="btn-primary flex-1 text-center"
              >
                View progress
              </Link>
              <Link href={`/play?session=${shareableSessionId}`} className="btn-secondary flex-1 text-center">
                Open game (preview)
              </Link>
              <button onClick={closeShareModal} className="btn-secondary flex-1">Done</button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
