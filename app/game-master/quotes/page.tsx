'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'

interface FamousQuote {
  id: string
  text: string
  author: string | null
  stage: string
  createdAt: string
}

const STAGES = ['PREPARATION', 'INCUBATION', 'ILLUMINATION', 'VERIFICATION'] as const

export default function GameMasterQuotesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [quotes, setQuotes] = useState<FamousQuote[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [form, setForm] = useState({ text: '', author: '', stage: 'PREPARATION' as string })

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
      return
    }
    if (status === 'authenticated' && (session?.user?.role !== 'TEACHER' && session?.user?.role !== 'ADMIN')) {
      router.push('/student')
      return
    }
    loadQuotes()
  }, [status, session, router])

  const loadQuotes = async () => {
    try {
      const res = await fetch('/api/quotes/famous')
      const data = await res.json()
      setQuotes(Array.isArray(data) ? data : [])
    } catch {
      setQuotes([])
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.text.trim()) return
    setSubmitting(true)
    try {
      const res = await fetch('/api/quotes/famous', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: form.text.trim(),
          author: form.author.trim() || undefined,
          stage: form.stage,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        alert(data.error || 'Failed to add quote')
        return
      }
      setForm({ text: '', author: '', stage: 'PREPARATION' })
      loadQuotes()
    } catch {
      alert('Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (quoteId: string) => {
    if (!confirm('Remove this quote from the famous quotes pool?')) return
    setDeletingId(quoteId)
    try {
      const res = await fetch(`/api/quotes/famous/${quoteId}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json()
        alert(data.error || 'Failed to delete')
        return
      }
      loadQuotes()
    } catch {
      alert('Something went wrong')
    } finally {
      setDeletingId(null)
    }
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
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link href="/game-master" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
            ← Game Master
          </Link>
        </div>
        <h1 className="text-2xl font-display font-bold text-gray-900 mb-2">Manage famous quotes</h1>
        <p className="text-gray-600 text-sm mb-6">
          These quotes appear in the puzzle (quote pieces) for all games. Add or remove them here. If none are set, default quotes are used.
        </p>

        <form onSubmit={handleAdd} className="card mb-6">
          <h2 className="text-lg font-semibold mb-3">Add a famous quote</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Quote text</label>
              <textarea
                value={form.text}
                onChange={(e) => setForm((f) => ({ ...f, text: e.target.value }))}
                className="input-field min-h-[80px]"
                placeholder="e.g. Creativity is intelligence having fun."
                maxLength={500}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Author (optional)</label>
              <input
                type="text"
                value={form.author}
                onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))}
                className="input-field"
                placeholder="e.g. Albert Einstein"
                maxLength={100}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stage</label>
              <select
                value={form.stage}
                onChange={(e) => setForm((f) => ({ ...f, stage: e.target.value }))}
                className="input-field"
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Adding…' : 'Add quote'}
            </button>
          </div>
        </form>

        <div className="card">
          <h2 className="text-lg font-semibold mb-3">Current famous quotes ({quotes.length})</h2>
          {quotes.length === 0 ? (
            <p className="text-gray-500 py-4">No custom quotes yet. The game will use built-in defaults until you add some.</p>
          ) : (
            <ul className="space-y-3">
              {quotes.map((q) => (
                <li key={q.id} className="border border-gray-200 rounded-lg p-3 flex justify-between items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-gray-900">&quot;{q.text}&quot;</p>
                    {q.author && <p className="text-sm text-gray-500 mt-1">— {q.author}</p>}
                    <span className="inline-block mt-1 text-xs text-gray-400">{q.stage}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(q.id)}
                    disabled={deletingId === q.id}
                    className="text-red-600 hover:text-red-800 text-sm font-medium shrink-0"
                  >
                    {deletingId === q.id ? 'Removing…' : 'Remove'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  )
}
