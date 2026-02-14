/**
 * Verifies Supabase (Postgres) connection using Prisma.
 * Run from project root: node scripts/check-supabase.js
 * Requires: .env with DATABASE_URL set to Supabase pooler URI.
 */
const path = require('path')
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') })

const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error('Missing DATABASE_URL in .env')
    process.exit(1)
  }
  const url = process.env.DATABASE_URL
  const isSupabase = url.includes('supabase.com')
  console.log('DATABASE_URL set:', isSupabase ? 'Supabase' : 'Other Postgres')
  console.log('Testing connection...')

  try {
    await prisma.$queryRaw`SELECT 1`
    console.log('✓ Database connection OK')
  } catch (e) {
    console.error('✗ Database connection failed:', e.message)
    if (e.message && e.message.includes('Tenant or user not found')) {
      console.error('\nTip: Check SUPABASE_SETUP.md — the pooler host region must match your project (e.g. aws-0-ap-south-1).')
    }
    process.exit(1)
  }

  try {
    const tables = await prisma.$queryRaw`
      SELECT tablename FROM pg_tables
      WHERE schemaname = 'public'
      ORDER BY tablename
    `
    console.log('✓ Public tables:', tables.map((t) => t.tablename).join(', ') || '(none)')
  } catch (e) {
    console.warn('Could not list tables:', e.message)
  }

  await prisma.$disconnect()
}

main()
