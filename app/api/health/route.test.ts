import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('@/lib/prisma', () => ({
  prisma: {
    $queryRaw: vi.fn(),
  },
}))

import { GET } from './route'
import { prisma } from '@/lib/prisma'

describe('GET /api/health', () => {
  beforeEach(() => {
    vi.mocked(prisma.$queryRaw).mockReset()
  })

  it('returns 200 and database connected when DB is ok', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValueOnce(undefined as never)
    const res = await GET()
    const data = await res.json()
    expect(res.status).toBe(200)
    expect(data).toEqual({ ok: true, database: 'connected' })
  })

  it('returns 503 and database error when DB fails', async () => {
    vi.mocked(prisma.$queryRaw).mockRejectedValueOnce(new Error('Connection refused'))
    const res = await GET()
    const data = await res.json()
    expect(res.status).toBe(503)
    expect(data).toEqual({ ok: false, database: 'error' })
  })
})
