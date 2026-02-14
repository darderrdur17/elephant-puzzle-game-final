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

export default function StudentPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [classGroups, setClassGroups] = useState<ClassGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [showJoinModal, setShowJoinModal] = useState(false)
  const [joinCode, setJoinCode] = useState('')
  const [gameLink, setGameLink] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    } else if (status === 'authenticated') {
      if (session?.user?.role === 'TEACHER' || session?.user?.role === 'ADMIN') {
        router.push('/game-master')
        return
      }
      loadClassGroups()
    }
  }, [status, session, router])

  const loadClassGroups = async () => {
    try {
      const response = await fetch('/api/classes')
      const data = await response.json()
      setClassGroups(Array.isArray(data) ? data : [])
    } catch {
      setClassGroups([])
    } finally {
      setLoading(false)
    }
  }

  const handleJoinClass = async () => {
    try {
      const response = await fetch('/api/classes/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: joinCode.trim().toUpperCase() }),
      })
      const data = await response.json()
      if (response.ok) {
        setShowJoinModal(false)
        setJoinCode('')
        loadClassGroups()
      } else {
        alert(data.error || 'Invalid class code')
      }
    } catch {
      alert('Something went wrong')
    }
  }

  const handleJoinGameLink = () => {
    const trimmed = gameLink.trim()
    if (!trimmed) return
    const match = trimmed.match(/\/join\/([a-z0-9]+)/i) || trimmed.match(/^([a-z0-9]+)$/i)
    const sessionId = match ? match[1] : trimmed
    router.push(`/join/${sessionId}`)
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
              Student Dashboard 🎓
            </h1>
            <p className="text-gray-600 mt-1">Welcome, {session?.user?.name}</p>
          </div>
          <div className="flex gap-2">
            <Link href="/" className="btn-secondary">Home</Link>
            <button onClick={() => signOut()} className="btn-secondary">Sign Out</button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="card">
            <h2 className="text-xl font-semibold mb-3">Join with game link</h2>
            <p className="text-gray-600 text-sm mb-3">
              Paste the link your teacher shared to join their game.
            </p>
            <input
              type="text"
              value={gameLink}
              onChange={(e) => setGameLink(e.target.value)}
              placeholder="Paste game link or session ID"
              className="input-field mb-3"
            />
            <button onClick={handleJoinGameLink} className="btn-primary w-full tap-target">
              Join Game
            </button>
          </div>

          <button
            onClick={() => setShowJoinModal(true)}
            className="card hover:shadow-xl transition-shadow cursor-pointer text-left"
          >
            <div className="text-4xl mb-2">🔗</div>
            <h3 className="text-xl font-semibold mb-2">Join a class</h3>
            <p className="text-gray-600">Enter a class code to see classes and games</p>
          </button>

          <Link href="/play" className="card hover:shadow-xl transition-shadow cursor-pointer">
            <div className="text-4xl mb-2">🎮</div>
            <h3 className="text-xl font-semibold mb-2">Play solo</h3>
            <p className="text-gray-600">Practice the puzzle on your own</p>
          </Link>
        </div>

        <div className="card">
          <h2 className="text-2xl font-semibold mb-4">My classes</h2>
          {classGroups.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No classes yet. Join a class with a code, or use a game link from your teacher.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {classGroups.map((c) => (
                <Link
                  key={c.id}
                  href={`/class/${c.id}`}
                  className="border-2 border-gray-200 rounded-lg p-4 hover:border-primary-500 transition-colors"
                >
                  <h3 className="font-semibold text-lg">{c.name}</h3>
                  <p className="text-sm text-gray-600">Code: <span className="font-mono font-bold">{c.code}</span></p>
                  <p className="text-sm text-primary-600 mt-2">{c._count.users} students · View class →</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {showJoinModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="card max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">Join a class</h2>
            <p className="text-gray-600 mb-4">Enter the class code from your teacher.</p>
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              className="input-field mb-4"
              placeholder="e.g. ABC123"
              maxLength={10}
            />
            <div className="flex gap-3">
              <button onClick={handleJoinClass} className="btn-primary flex-1">Join</button>
              <button onClick={() => { setShowJoinModal(false); setJoinCode('') }} className="btn-secondary flex-1">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
