import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const joinClassSchema = z.object({
  code: z.string().min(1, 'Class code is required').max(20),
})

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const parsed = joinClassSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }
    const { code } = parsed.data

    // Find class by code
    const classGroup = await prisma.classGroup.findUnique({
      where: { code },
    })

    if (!classGroup) {
      return NextResponse.json({ error: 'Invalid class code' }, { status: 404 })
    }

    // Check if already joined
    const existing = await prisma.classGroupUser.findUnique({
      where: {
        userId_classGroupId: {
          userId: session.user.id,
          classGroupId: classGroup.id,
        },
      },
    })

    if (existing) {
      return NextResponse.json({ error: 'Already joined this class' }, { status: 400 })
    }

    // Join class
    await prisma.classGroupUser.create({
      data: {
        userId: session.user.id,
        classGroupId: classGroup.id,
      },
    })

    return NextResponse.json({ message: 'Successfully joined class' })
  } catch (error) {
    console.error('Error joining class:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
