'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function CreateClassPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [created, setCreated] = useState<{ name: string; code: string } | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
      return
    }
    if (status === 'authenticated' && session?.user?.role !== 'TEACHER') {
      router.push('/dashboard')
    }
  }, [status, session, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!name.trim()) {
      setError('Class name is required')
      return
    }
    setLoading(true)
    try {
      const response = await fetch('/api/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim() }),
      })
      const data = await response.json()
      if (!response.ok) {
        setError(data.error || 'Failed to create class')
        return
      }
      setCreated({ name: data.name, code: data.code })
      setName('')
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner" />
      </div>
    )
  }

  if (session?.user?.role !== 'TEACHER') {
    return null
  }

  return (
    <main className="min-h-screen p-4 flex items-center justify-center">
      <div className="card max-w-md w-full">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl md:text-3xl font-display font-bold text-gray-900">
            Create Class
          </h1>
          <Link href="/dashboard" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
            ← Dashboard
          </Link>
        </div>

        {created ? (
          <div className="space-y-4">
            <div className="bg-green-50 border-2 border-green-200 text-green-800 px-4 py-3 rounded-lg">
              Class &quot;{created.name}&quot; created successfully!
            </div>
            <p className="text-gray-700">
              Share this code with your students so they can join:
            </p>
            <p className="font-mono text-2xl font-bold text-center p-4 bg-gray-100 rounded-lg tap-target">
              {created.code}
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setCreated(null)}
                className="btn-secondary flex-1"
              >
                Create Another
              </button>
              <Link href="/dashboard" className="btn-primary flex-1 text-center">
                Back to Dashboard
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Class name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
                placeholder="e.g. Creative Thinking 101"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full tap-target"
            >
              {loading ? 'Creating...' : 'Create Class'}
            </button>
          </form>
        )}
      </div>
    </main>
  )
}
