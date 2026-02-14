'use client'

import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'

interface ClassGroup {
  id: string
  name: string
  code: string
  _count: {
    users: number
  }
}

export default function Dashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [classGroups, setClassGroups] = useState<ClassGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [showJoinModal, setShowJoinModal] = useState(false)
  const [joinCode, setJoinCode] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    } else if (status === 'authenticated') {
      const role = session?.user?.role
      if (role === 'TEACHER' || role === 'ADMIN') {
        router.replace('/game-master')
        return
      }
      if (role === 'STUDENT') {
        router.replace('/student')
        return
      }
      loadClassGroups()
    }
  }, [status, session, router])

  const loadClassGroups = async () => {
    try {
      const response = await fetch('/api/classes')
      const data = await response.json()
      setClassGroups(data)
    } catch (error) {
      console.error('Failed to load classes:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleJoinClass = async () => {
    try {
      const response = await fetch('/api/classes/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: joinCode }),
      })

      if (response.ok) {
        setShowJoinModal(false)
        setJoinCode('')
        loadClassGroups()
      } else {
        alert('Invalid class code')
      }
    } catch (error) {
      console.error('Failed to join class:', error)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    )
  }

  const isTeacher = session?.user?.role === 'TEACHER'

  return (
    <main className="min-h-screen p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-gray-900">
              Welcome, {session?.user?.name}! 🐘
            </h1>
            <p className="text-gray-600 mt-1">
              {isTeacher ? 'Teacher Dashboard' : 'Student Dashboard'}
            </p>
          </div>
          <button
            onClick={() => signOut()}
            className="btn-secondary"
          >
            Sign Out
          </button>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {isTeacher ? (
            <>
              <Link href="/class/create" className="card hover:shadow-xl transition-shadow cursor-pointer">
                <div className="text-4xl mb-2">➕</div>
                <h3 className="text-xl font-semibold mb-2">Create Class</h3>
                <p className="text-gray-600">Start a new class group</p>
              </Link>
              <Link href="/play" className="card hover:shadow-xl transition-shadow cursor-pointer">
                <div className="text-4xl mb-2">🎮</div>
                <h3 className="text-xl font-semibold mb-2">Play Solo</h3>
                <p className="text-gray-600">Practice the puzzle yourself</p>
              </Link>
              <div className="card bg-gradient-to-br from-primary-50 to-purple-50">
                <div className="text-4xl mb-2">👥</div>
                <h3 className="text-xl font-semibold mb-2">Total Students</h3>
                <p className="text-3xl font-bold text-primary-600">
                  {classGroups.reduce((sum, c) => sum + c._count.users, 0)}
                </p>
              </div>
            </>
          ) : (
            <>
              <button
                onClick={() => setShowJoinModal(true)}
                className="card hover:shadow-xl transition-shadow cursor-pointer text-left"
              >
                <div className="text-4xl mb-2">🔗</div>
                <h3 className="text-xl font-semibold mb-2">Join Class</h3>
                <p className="text-gray-600">Enter a class code to join</p>
              </button>
              <Link href="/play" className="card hover:shadow-xl transition-shadow cursor-pointer">
                <div className="text-4xl mb-2">🎮</div>
                <h3 className="text-xl font-semibold mb-2">Play Puzzle</h3>
                <p className="text-gray-600">Start playing immediately</p>
              </Link>
              <div className="card bg-gradient-to-br from-primary-50 to-purple-50">
                <div className="text-4xl mb-2">📚</div>
                <h3 className="text-xl font-semibold mb-2">My Classes</h3>
                <p className="text-3xl font-bold text-primary-600">{classGroups.length}</p>
              </div>
            </>
          )}
        </div>

        {/* Class Groups */}
        <div className="card">
          <h2 className="text-2xl font-semibold mb-4">
            {isTeacher ? 'My Classes' : 'Joined Classes'}
          </h2>
          {classGroups.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <div className="text-6xl mb-4">📭</div>
              <p>No classes yet. {isTeacher ? 'Create one to get started!' : 'Join a class to get started!'}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {classGroups.map((classGroup) => (
                <Link
                  key={classGroup.id}
                  href={`/class/${classGroup.id}`}
                  className="border-2 border-gray-200 rounded-lg p-4 hover:border-primary-500 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg">{classGroup.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Code: <span className="font-mono font-bold">{classGroup.code}</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-primary-600">
                        {classGroup._count.users}
                      </div>
                      <div className="text-xs text-gray-600">students</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Join Class Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="card max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">Join a Class</h2>
            <p className="text-gray-600 mb-4">
              Enter the class code provided by your teacher
            </p>
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              className="input-field mb-4"
              placeholder="CLASS-CODE"
              maxLength={10}
            />
            <div className="flex gap-3">
              <button onClick={handleJoinClass} className="btn-primary flex-1">
                Join
              </button>
              <button
                onClick={() => {
                  setShowJoinModal(false)
                  setJoinCode('')
                }}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
