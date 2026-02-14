import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Prevent this route from running at build time (avoids DB connection during `next build`)
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * GET /api/health
 * Returns 200 if the app is up. Checks DB connectivity at request time only.
 */
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`
    return NextResponse.json({ ok: true, database: 'connected' })
  } catch (error) {
    console.error('Health check failed:', error)
    return NextResponse.json(
      { ok: false, database: 'error' },
      { status: 503 }
    )
  }
}
