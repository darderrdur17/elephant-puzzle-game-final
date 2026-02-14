import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { FAMOUS_QUOTES, CreativityStage } from '@/lib/puzzle-types'

const createQuoteSchema = z.object({
  text: z.string().min(1, 'Quote text is required').max(2000),
  stage: z.nativeEnum(CreativityStage),
  sessionId: z.string().optional().nullable(),
})

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const sessionId = searchParams.get('sessionId')

    if (!sessionId) {
      return NextResponse.json({ error: 'Session ID required' }, { status: 400 })
    }

    const userQuotes = await prisma.quote.findMany({
      where: { sessionId },
    })

    const dbFamous = await prisma.quote.findMany({
      where: { isFamous: true, sessionId: null },
      take: 12,
    })
    const defaultFamous = Object.values(FAMOUS_QUOTES).flat()
    const famousForGame = dbFamous.length > 0
      ? dbFamous.map((q) => ({ id: q.id, text: q.text, author: q.author ?? undefined, stage: q.stage, isFamous: true }))
      : shuffle(defaultFamous)

    const combined = [...userQuotes, ...famousForGame]

    return NextResponse.json(combined)
  } catch (error) {
    console.error('Error fetching quotes:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const parsed = createQuoteSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }
    const { text, stage, sessionId } = parsed.data

    const quote = await prisma.quote.create({
      data: {
        text,
        stage,
        sessionId,
        userId: session.user.id,
        isFamous: false,
      },
    })

    return NextResponse.json(quote, { status: 201 })
  } catch (error) {
    console.error('Error creating quote:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
