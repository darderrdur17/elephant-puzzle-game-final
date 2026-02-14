import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/classes/[classGroupId]/members
 * Teacher only. Returns list of students in the class.
 */
export async function GET(
  _request: Request,
  { params }: { params: { classGroupId: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    if (session.user.role !== 'TEACHER' && session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Only teachers can view members' }, { status: 403 })
    }

    const classGroupId = params.classGroupId
    if (!classGroupId) {
      return NextResponse.json({ error: 'classGroupId required' }, { status: 400 })
    }

    const classGroup = await prisma.classGroup.findFirst({
      where: { id: classGroupId, teacherId: session.user.id },
      include: {
        users: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
        },
      },
    })

    if (!classGroup) {
      return NextResponse.json({ error: 'Class not found' }, { status: 404 })
    }

    const members = classGroup.users.map((u) => ({
      id: u.user.id,
      name: u.user.name,
      email: u.user.email,
      joinedAt: u.joinedAt,
    }))

    return NextResponse.json({ members })
  } catch (error) {
    console.error('Error fetching class members:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
