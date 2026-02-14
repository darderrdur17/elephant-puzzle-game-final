import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

/**
 * DELETE /api/classes/[classGroupId]
 * Teacher only. Deletes the class and all related data (sessions, members).
 */
export async function DELETE(
  _request: Request,
  { params }: { params: { classGroupId: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    if (session.user.role !== 'TEACHER' && session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Only teachers can delete a class' }, { status: 403 })
    }

    const classGroupId = params.classGroupId
    if (!classGroupId) {
      return NextResponse.json({ error: 'classGroupId required' }, { status: 400 })
    }

    const classGroup = await prisma.classGroup.findFirst({
      where: { id: classGroupId, teacherId: session.user.id },
    })

    if (!classGroup) {
      return NextResponse.json({ error: 'Class not found' }, { status: 404 })
    }

    await prisma.classGroup.delete({
      where: { id: classGroupId },
    })

    return NextResponse.json({ ok: true, message: 'Class deleted' })
  } catch (error) {
    console.error('Error deleting class:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
