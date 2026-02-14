import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

/**
 * DELETE /api/quotes/famous/[quoteId]
 * Teacher only. Deletes a famous quote (must be isFamous and sessionId null).
 */
export async function DELETE(
  _request: Request,
  { params }: { params: { quoteId: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    if (session.user.role !== 'TEACHER' && session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Only teachers can delete famous quotes' }, { status: 403 })
    }

    const quoteId = params.quoteId
    if (!quoteId) {
      return NextResponse.json({ error: 'quoteId required' }, { status: 400 })
    }

    const quote = await prisma.quote.findFirst({
      where: { id: quoteId, isFamous: true, sessionId: null },
    })

    if (!quote) {
      return NextResponse.json({ error: 'Quote not found' }, { status: 404 })
    }

    await prisma.quote.delete({ where: { id: quoteId } })

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Error deleting famous quote:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
