import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { clampScore, clampTimeElapsed } from '@/lib/scoring'

const saveStateSchema = z.object({
  sessionId: z.string().min(1, 'sessionId is required'),
  placedIds: z.array(z.string()).optional().default([]),
  timeElapsed: z.number().int().min(0).optional().default(0),
  score: z.number().int().min(0).optional().default(0),
  stageComplete: z.boolean().optional().default(false),
  quoteComplete: z.boolean().optional().default(false),
})

/**
 * GET /api/game/state?sessionId=xxx
 * Returns current user's game state for a session (for resume).
 */
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const sessionId = searchParams.get('sessionId')
    if (!sessionId) {
      return NextResponse.json({ error: 'sessionId required' }, { status: 400 })
    }

    if (sessionId.startsWith('solo-')) {
      return NextResponse.json(null)
    }

    const gameState = await prisma.gameState.findUnique({
      where: {
        userId_sessionId: {
          userId: session.user.id,
          sessionId,
        },
      },
    })

    if (!gameState) {
      return NextResponse.json(null)
    }

    const placedPieces = gameState.placedPieces as { placedIds?: string[] } | null
    return NextResponse.json({
      placedIds: Array.isArray(placedPieces?.placedIds) ? placedPieces.placedIds : [],
      timeElapsed: gameState.timeElapsed,
      score: gameState.score,
      stageComplete: gameState.stageComplete,
      quoteComplete: gameState.quoteComplete,
    })
  } catch (error) {
    console.error('Error fetching game state:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

/**
 * POST /api/game/state
 * Saves current game state (during play). Body: { sessionId, placedIds, timeElapsed, score, stageComplete, quoteComplete }
 */
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const parsed = saveStateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }
    const { sessionId, placedIds, timeElapsed, score, stageComplete, quoteComplete } = parsed.data

    const safeScore = clampScore(score)
    const safeTime = clampTimeElapsed(timeElapsed)

    if (sessionId.startsWith('solo-')) {
      return NextResponse.json({ ok: true, saved: false })
    }

    const gameSession = await prisma.gameSession.findUnique({
      where: { id: sessionId },
    })
    if (!gameSession) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 })
    }

    const placedPieces = { placedIds: Array.isArray(placedIds) ? placedIds : [] }

    await prisma.gameState.upsert({
      where: {
        userId_sessionId: {
          userId: session.user.id,
          sessionId,
        },
      },
      create: {
        userId: session.user.id,
        sessionId,
        placedPieces,
        stageComplete: !!stageComplete,
        quoteComplete: !!quoteComplete,
        timeElapsed: safeTime,
        score: safeScore,
      },
      update: {
        placedPieces,
        stageComplete: !!stageComplete,
        quoteComplete: !!quoteComplete,
        timeElapsed: safeTime,
        score: safeScore,
        lastSaved: new Date(),
      },
    })

    return NextResponse.json({ ok: true, saved: true })
  } catch (error) {
    console.error('Error saving game state:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
