'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import Link from 'next/link'

export default function Home() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'authenticated') {
      const role = (session?.user as { role?: string })?.role
      if (role === 'TEACHER' || role === 'ADMIN') router.push('/game-master')
      else router.push('/student')
    }
  }, [status, session, router])

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl w-full space-y-8 animate-slide-in">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-6xl font-display font-bold text-gray-900">
            🐘 Elephant Puzzle
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mx-auto">
            Explore the Four Stages of Creativity Through an Interactive Jigsaw Puzzle
          </p>
        </div>

        {/* Stage Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-12">
          <div className="card hover:shadow-xl transition-shadow">
            <div className="flex items-center space-x-3 mb-2">
              <span className="text-3xl">🔍</span>
              <h3 className="text-xl font-semibold text-primary-700">Preparation</h3>
            </div>
            <p className="text-gray-600">Gathering knowledge and resources</p>
          </div>
          
          <div className="card hover:shadow-xl transition-shadow">
            <div className="flex items-center space-x-3 mb-2">
              <span className="text-3xl">💭</span>
              <h3 className="text-xl font-semibold text-primary-700">Incubation</h3>
            </div>
            <p className="text-gray-600">Subconscious processing and reflection</p>
          </div>
          
          <div className="card hover:shadow-xl transition-shadow">
            <div className="flex items-center space-x-3 mb-2">
              <span className="text-3xl">💡</span>
              <h3 className="text-xl font-semibold text-primary-700">Illumination</h3>
            </div>
            <p className="text-gray-600">The &quot;Aha!&quot; moment of insight</p>
          </div>
          
          <div className="card hover:shadow-xl transition-shadow">
            <div className="flex items-center space-x-3 mb-2">
              <span className="text-3xl">✅</span>
              <h3 className="text-xl font-semibold text-primary-700">Verification</h3>
            </div>
            <p className="text-gray-600">Testing and refining the idea</p>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link href="/auth/signin" className="btn-primary w-full sm:w-auto text-center">
            Sign In
          </Link>
          <Link href="/auth/signup" className="btn-secondary w-full sm:w-auto text-center">
            Create Account
          </Link>
        </div>

        {/* Features */}
        <div className="card mt-8">
          <h2 className="text-2xl font-semibold mb-4 text-center">Game Features</h2>
          <ul className="space-y-3 text-gray-700">
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span>Interactive jigsaw puzzle with stage-based progression</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span>Submit your own creativity quotes to become puzzle pieces</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span>Three difficulty levels: Easy, Medium, and Hard</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span>Class-based gameplay with leaderboards and progress tracking</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span>Mobile-friendly design for play anywhere</span>
            </li>
          </ul>
        </div>
      </div>
    </main>
  )
}
