// Load .env first (before Prisma) so DATABASE_URL is available
require('dotenv').config({ path: require('path').resolve(process.cwd(), '.env') })
if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Copy .env.example to .env and set your PostgreSQL connection string.')
  process.exit(1)
}

const { PrismaClient } = require('@prisma/client')
const { hash } = require('bcryptjs')

const prisma = new PrismaClient()

const GAME_MASTER_EMAIL = 'gamemaster@test.com'
const GAME_MASTER_PASSWORD = 'GameMaster123'
const GAME_MASTER_NAME = 'Test Game Master'

async function main() {
  const hashedPassword = await hash(GAME_MASTER_PASSWORD, 12)
  const user = await prisma.user.upsert({
    where: { email: GAME_MASTER_EMAIL },
    update: { password: hashedPassword, name: GAME_MASTER_NAME, role: 'TEACHER' },
    create: {
      email: GAME_MASTER_EMAIL,
      name: GAME_MASTER_NAME,
      password: hashedPassword,
      role: 'TEACHER',
    },
  })
  console.log('Dummy game master account ready:', user.email)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
