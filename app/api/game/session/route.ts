import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const createSessionSchema = z.object({
  classGroupId: z.string().min(1, 'classGroupId is required'),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).optional().default('MEDIUM'),
})

/**
 * POST /api/game/session
 * Game Master only. Creates a new game session for a class.
 * Body: { classGroupId: string, difficulty?: EASY | MEDIUM | HARD }
 * Returns: { sessionId, shareableUrl, classGroup }
 */
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    if (session.user.role !== 'TEACHER' && session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Only teachers can start a game' }, { status: 403 })
    }

    const body = await request.json()
    const parsed = createSessionSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }
    const { classGroupId, difficulty } = parsed.data

    const classGroup = await prisma.classGroup.findFirst({
      where: { id: classGroupId, teacherId: session.user.id },
    })
    if (!classGroup) {
      return NextResponse.json({ error: 'Class not found' }, { status: 404 })
    }

    const gameSession = await prisma.gameSession.create({
      data: {
        classGroupId,
        difficulty,
        status: 'ACTIVE',
      },
    })

    const baseUrl = process.env.NEXTAUTH_URL || (request.url && new URL(request.url).origin) || 'http://localhost:3000'
    const shareableUrl = `${baseUrl}/join/${gameSession.id}`

    return NextResponse.json({
      sessionId: gameSession.id,
      shareableUrl,
      classGroup: { id: classGroup.id, name: classGroup.name, code: classGroup.code },
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating game session:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
