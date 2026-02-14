import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

/**
 * GET /api/game/sessions
 * Teacher only. Returns game sessions for the teacher's classes (for dashboard / progress links).
 */
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    if (session.user.role !== 'TEACHER' && session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Only teachers can list sessions' }, { status: 403 })
    }

    const classIds = await prisma.classGroup.findMany({
      where: { teacherId: session.user.id },
      select: { id: true },
    }).then((rows) => rows.map((r) => r.id))

    const sessions = await prisma.gameSession.findMany({
      where: { classGroupId: { in: classIds } },
      include: {
        classGroup: { select: { id: true, name: true, code: true } },
        _count: { select: { gameStates: true } },
      },
      orderBy: { startedAt: 'desc' },
      take: 50,
    })

    return NextResponse.json(sessions)
  } catch (error) {
    console.error('Error listing game sessions:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
