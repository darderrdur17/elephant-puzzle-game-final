import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { clampScore, clampTimeElapsed } from '@/lib/scoring'

const completeGameSchema = z.object({
  sessionId: z.string().min(1, 'sessionId is required'),
  timeElapsed: z.number().int().min(0).optional().default(0),
  score: z.number().int().min(0).optional().default(0),
})

/**
 * POST /api/game/complete
 * Saves game completion (time, score). For class sessions we persist to DB;
 * for solo play (sessionId like "solo-*") we just return 200.
 */
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const parsed = completeGameSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }
    const { sessionId, timeElapsed = 0, score = 0 } = parsed.data

    const safeScore = clampScore(score)
    const safeTime = clampTimeElapsed(timeElapsed)

    // Solo play uses sessionId like "solo-1234567890" — no DB persistence
    if (sessionId.startsWith('solo-')) {
      return NextResponse.json({ ok: true, saved: false })
    }

    // Check if this is a valid GameSession (class game)
    const gameSession = await prisma.gameSession.findUnique({
      where: { id: sessionId },
    })

    if (!gameSession) {
      return NextResponse.json({ ok: true, saved: false })
    }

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
        placedPieces: [],
        stageComplete: true,
        quoteComplete: true,
        timeElapsed: safeTime,
        score: safeScore,
      },
      update: {
        timeElapsed: safeTime,
        score: safeScore,
        quoteComplete: true,
        stageComplete: true,
        lastSaved: new Date(),
      },
    })

    return NextResponse.json({ ok: true, saved: true })
  } catch (error) {
    console.error('Error saving game completion:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
