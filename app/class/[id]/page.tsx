'use client'

import { useSession } from 'next-auth/react'
import { useRouter, useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'

interface ClassGroup {
  id: string
  name: string
  code: string
  _count: { users: number }
}

interface Member {
  id: string
  name: string | null
  email: string
  joinedAt: string
}

export default function ClassDetailPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const id = params?.id as string
  const [classGroup, setClassGroup] = useState<ClassGroup | null>(null)
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [leaving, setLeaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
      return
    }
    if (status === 'authenticated' && id) {
      fetch('/api/classes')
        .then((res) => res.json())
        .then((classes: ClassGroup[]) => {
          const found = classes.find((c) => c.id === id)
          setClassGroup(found || null)
        })
        .catch(() => setClassGroup(null))
        .finally(() => setLoading(false))
    }
  }, [status, id, router])

  useEffect(() => {
    if (!id || !classGroup || (session?.user?.role !== 'TEACHER' && session?.user?.role !== 'ADMIN')) return
    fetch(`/api/classes/${id}/members`)
      .then((res) => res.json())
      .then((data) => data.members && setMembers(data.members))
      .catch(() => {})
  }, [id, classGroup, session?.user?.role])

  const handleLeaveClass = async () => {
    if (!id || !confirm('Leave this class? You can rejoin later with the class code.')) return
    setLeaving(true)
    try {
      const res = await fetch('/api/classes/leave', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ classGroupId: id }),
      })
      const data = await res.json()
      if (!res.ok) {
        alert(data.error || 'Failed to leave class')
        return
      }
      router.push('/student')
    } catch {
      alert('Something went wrong')
    } finally {
      setLeaving(false)
    }
  }

  const handleDeleteClass = async () => {
    if (!id || !confirm('Delete this class? All sessions and member links will be removed. This cannot be undone.')) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/classes/${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) {
        alert(data.error || 'Failed to delete class')
        return
      }
      router.push('/game-master')
    } catch {
      alert('Something went wrong')
    } finally {
      setDeleting(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner" />
      </div>
    )
  }

  if (!classGroup) {
    return (
      <main className="min-h-screen p-4 flex items-center justify-center">
        <div className="card max-w-md w-full text-center">
          <p className="text-gray-600 mb-4">Class not found or you don’t have access.</p>
          <Link href="/dashboard" className="btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </main>
    )
  }

  const isTeacher = session?.user?.role === 'TEACHER' || session?.user?.role === 'ADMIN'
  const dashboardLink = isTeacher ? '/game-master' : '/student'

  return (
    <main className="min-h-screen p-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link href={dashboardLink} className="text-primary-600 hover:text-primary-700 text-sm font-medium">
            ← Back to Dashboard
          </Link>
        </div>
        <div className="card">
          <h1 className="text-2xl md:text-3xl font-display font-bold text-gray-900 mb-2">
            {classGroup.name}
          </h1>
          <p className="text-gray-600 mb-4">
            Code: <span className="font-mono font-bold">{classGroup.code}</span>
          </p>
          <p className="text-lg font-semibold text-primary-600 mb-6">
            {classGroup._count.users} student{classGroup._count.users !== 1 ? 's' : ''} joined
          </p>

          {isTeacher && members.length > 0 && (
            <div className="mb-6">
              <h2 className="text-lg font-semibold mb-2">Class members</h2>
              <ul className="space-y-1 text-sm border rounded-lg p-3 bg-gray-50">
                {members.map((m) => (
                  <li key={m.id} className="flex justify-between items-center">
                    <span className="font-medium">{m.name || m.email}</span>
                    <span className="text-gray-500">{m.email}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/play"
              className="btn-primary flex-1 text-center tap-target"
            >
              {isTeacher ? 'Play as teacher' : 'Play puzzle'}
            </Link>
            {!isTeacher && (
              <button
                onClick={handleLeaveClass}
                disabled={leaving}
                className="btn-secondary flex-1"
              >
                {leaving ? 'Leaving…' : 'Leave class'}
              </button>
            )}
            {isTeacher && (
              <button
                onClick={handleDeleteClass}
                disabled={deleting}
                className="btn-secondary flex-1 border-red-300 text-red-700 hover:border-red-500 hover:bg-red-50"
              >
                {deleting ? 'Deleting…' : 'Delete class'}
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
