import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/quotes/famous
 * Teacher only. Returns all famous quotes (stored in DB, sessionId null).
 */
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    if (session.user.role !== 'TEACHER' && session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Only teachers can manage famous quotes' }, { status: 403 })
    }

    const quotes = await prisma.quote.findMany({
      where: { isFamous: true, sessionId: null },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(quotes)
  } catch (error) {
    console.error('Error fetching famous quotes:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

/**
 * POST /api/quotes/famous
 * Teacher only. Body: { text: string, author?: string, stage: CreativityStage }
 */
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    if (session.user.role !== 'TEACHER' && session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Only teachers can add famous quotes' }, { status: 403 })
    }

    const body = await request.json()
    const { text, author, stage } = body
    if (!text || typeof text !== 'string' || !stage) {
      return NextResponse.json({ error: 'text and stage required' }, { status: 400 })
    }
    const validStages = ['PREPARATION', 'INCUBATION', 'ILLUMINATION', 'VERIFICATION']
    if (!validStages.includes(stage)) {
      return NextResponse.json({ error: 'Invalid stage' }, { status: 400 })
    }

    const quote = await prisma.quote.create({
      data: {
        text: text.trim().slice(0, 500),
        author: author ? String(author).trim().slice(0, 100) : null,
        stage,
        isFamous: true,
        sessionId: null,
        userId: session.user.id,
      },
    })

    return NextResponse.json(quote, { status: 201 })
  } catch (error) {
    console.error('Error creating famous quote:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
