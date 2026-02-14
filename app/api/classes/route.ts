import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const createClassSchema = z.object({
  name: z.string().min(1, 'Class name is required').max(200),
})

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const isTeacher = session.user.role === 'TEACHER'

    if (isTeacher) {
      const classes = await prisma.classGroup.findMany({
        where: { teacherId: session.user.id },
        include: {
          _count: {
            select: { users: true }
          }
        }
      })
      return NextResponse.json(classes)
    } else {
      const classes = await prisma.classGroup.findMany({
        where: {
          users: {
            some: { userId: session.user.id }
          }
        },
        include: {
          _count: {
            select: { users: true }
          }
        }
      })
      return NextResponse.json(classes)
    }
  } catch (error) {
    console.error('Error fetching classes:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id || session.user.role !== 'TEACHER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const parsed = createClassSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }
    const { name } = parsed.data
    const code = Math.random().toString(36).substring(2, 8).toUpperCase()

    const classGroup = await prisma.classGroup.create({
      data: {
        name,
        code,
        teacherId: session.user.id,
      }
    })

    return NextResponse.json(classGroup, { status: 201 })
  } catch (error) {
    console.error('Error creating class:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
