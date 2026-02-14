import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/game/session/[sessionId]/progress
 * Teacher only. Returns session info + all GameState rows for that session (students' progress).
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
    if (session.user.role !== 'TEACHER' && session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Only teachers can view progress' }, { status: 403 })
    }

    const sessionId = params.sessionId
    if (!sessionId) {
      return NextResponse.json({ error: 'sessionId required' }, { status: 400 })
    }

    const gameSession = await prisma.gameSession.findUnique({
      where: { id: sessionId },
      include: {
        classGroup: { select: { id: true, name: true, code: true, teacherId: true } },
        gameStates: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
        },
      },
    })

    if (!gameSession) {
      return NextResponse.json({ error: 'Game session not found' }, { status: 404 })
    }

    if (gameSession.classGroup.teacherId !== session.user.id) {
      return NextResponse.json({ error: 'You do not own this class' }, { status: 403 })
    }

    const progress = gameSession.gameStates.map((gs) => {
      const placed = (gs.placedPieces as { placedIds?: string[] })?.placedIds ?? []
      const placedCount = placed.length
      let phaseLabel = 'Not started'
      if (gs.quoteComplete) phaseLabel = 'Completed'
      else if (gs.stageComplete) phaseLabel = `Quotes: ${Math.max(0, placedCount - 4)} placed`
      else if (placedCount > 0) phaseLabel = `Stages: ${Math.min(placedCount, 4)}/4`

      return {
        userId: gs.userId,
        userName: gs.user.name || gs.user.email || 'Unknown',
        userEmail: gs.user.email,
        score: gs.score,
        timeElapsed: gs.timeElapsed,
        stageComplete: gs.stageComplete,
        quoteComplete: gs.quoteComplete,
        placedCount,
        phaseLabel,
        lastSaved: gs.lastSaved,
      }
    })

    const { teacherId: _t, ...classGroup } = gameSession.classGroup as { id: string; name: string; code: string; teacherId: string }
    return NextResponse.json({
      session: {
        id: gameSession.id,
        difficulty: gameSession.difficulty,
        status: gameSession.status,
        startedAt: gameSession.startedAt,
        endedAt: gameSession.endedAt,
        classGroup: { id: classGroup.id, name: classGroup.name, code: classGroup.code },
      },
      progress,
    })
  } catch (error) {
    console.error('Error fetching progress:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
