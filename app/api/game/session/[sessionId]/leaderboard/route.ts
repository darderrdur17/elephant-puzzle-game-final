import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { compareLeaderboardEntries } from '@/lib/scoring'

/**
 * GET /api/game/session/[sessionId]/leaderboard
 * Returns top scores for this session. Caller must be in the class (student or teacher).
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
        classGroup: { select: { id: true, teacherId: true } },
        gameStates: {
          include: {
            user: { select: { name: true, email: true } },
          },
        },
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

    const teacherId = (gameSession.classGroup as { teacherId?: string }).teacherId
    if (!isInClass && teacherId !== session.user.id) {
      return NextResponse.json({ error: 'You must be in this class to view the leaderboard' }, { status: 403 })
    }

    const entries = gameSession.gameStates
      .filter((gs) => gs.quoteComplete)
      .map((gs) => ({
        userName: gs.user.name || gs.user.email || 'Anonymous',
        score: gs.score,
        timeElapsed: gs.timeElapsed,
        quoteComplete: true,
      }))
      .sort(compareLeaderboardEntries)
      .slice(0, 10)

    return NextResponse.json({ entries })
  } catch (error) {
    console.error('Error fetching leaderboard:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
