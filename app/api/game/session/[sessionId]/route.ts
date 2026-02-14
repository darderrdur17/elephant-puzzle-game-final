import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const patchSessionSchema = z.object({
  status: z.enum(['ACTIVE', 'PAUSED', 'COMPLETED']),
})

/**
 * GET /api/game/session/[sessionId]
 * Returns session info (for join page). User must be in the class to see details.
 */
export async function GET(
  _request: Request,
  { params }: { params: { sessionId: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const sessionId = params.sessionId
    if (!sessionId) {
      return NextResponse.json({ error: 'sessionId required' }, { status: 400 })
    }

    const gameSession = await prisma.gameSession.findUnique({
      where: { id: sessionId },
      include: {
        classGroup: { select: { id: true, name: true, code: true } },
      },
    })

    if (!gameSession) {
      return NextResponse.json({ error: 'Game session not found' }, { status: 404 })
    }

    const isInClass = await prisma.classGroupUser.findUnique({
      where: {
        userId_classGroupId: {
          userId: session.user.id,
          classGroupId: gameSession.classGroupId,
        },
      },
    })

    return NextResponse.json({
      id: gameSession.id,
      difficulty: gameSession.difficulty,
      status: gameSession.status,
      startedAt: gameSession.startedAt,
      classGroup: gameSession.classGroup,
      canJoin: !!isInClass,
    })
  } catch (error) {
    console.error('Error fetching game session:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

/**
 * PATCH /api/game/session/[sessionId]
 * Teacher only. Body: { status: 'ACTIVE' | 'PAUSED' | 'COMPLETED' }.
 * COMPLETED sets endedAt; PAUSED/ACTIVE clear it.
 */
export async function PATCH(
  request: Request,
  { params }: { params: { sessionId: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    if (session.user.role !== 'TEACHER' && session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Only teachers can end a game' }, { status: 403 })
    }

    const sessionId = params.sessionId
    if (!sessionId) {
      return NextResponse.json({ error: 'sessionId required' }, { status: 400 })
    }

    const body = await request.json().catch(() => ({}))
    const parsed = patchSessionSchema.safeParse(body)
    const status = parsed.success ? parsed.data.status : 'COMPLETED'

    const gameSession = await prisma.gameSession.findUnique({
      where: { id: sessionId },
      include: { classGroup: { select: { teacherId: true } } },
    })

    if (!gameSession) {
      return NextResponse.json({ error: 'Game session not found' }, { status: 404 })
    }
    if (gameSession.classGroup.teacherId !== session.user.id) {
      return NextResponse.json({ error: 'You do not own this class' }, { status: 403 })
    }

    await prisma.gameSession.update({
      where: { id: sessionId },
      data: {
        status,
        endedAt: status === 'COMPLETED' ? new Date() : null,
      },
    })

    return NextResponse.json({ ok: true, status })
  } catch (error) {
    console.error('Error updating game session:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
