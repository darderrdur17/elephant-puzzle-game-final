import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const leaveClassSchema = z.object({
  classGroupId: z.string().min(1, 'classGroupId is required'),
})

/**
 * POST /api/classes/leave
 * Student leaves a class. Body: { classGroupId: string }
 */
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const parsed = leaveClassSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }
    const { classGroupId } = parsed.data

    const membership = await prisma.classGroupUser.findUnique({
      where: {
        userId_classGroupId: {
          userId: session.user.id,
          classGroupId,
        },
      },
    })

    if (!membership) {
      return NextResponse.json({ error: 'You are not in this class' }, { status: 400 })
    }

    await prisma.classGroupUser.delete({
      where: {
        userId_classGroupId: {
          userId: session.user.id,
          classGroupId,
        },
      },
    })

    return NextResponse.json({ ok: true, message: 'Left class' })
  } catch (error) {
    console.error('Error leaving class:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
