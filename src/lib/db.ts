import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'
import fs from 'node:fs'
import path from 'node:path'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
  pgPool: Pool | undefined
}

function createPool() {
  const connectionString = process.env.DATABASE_URL

  if (!connectionString) {
    throw new Error('DATABASE_URL is not configured')
  }

  const caPath = path.join(
    process.cwd(),
    'prisma',
    'supabase-ca.crt',
  )

  const ca = fs.readFileSync(caPath, 'utf8')

  return new Pool({
    connectionString,
    ssl: {
      ca,
      rejectUnauthorized: true,
    },
  })
}

const pool =
  globalForPrisma.pgPool ?? createPool()

const adapter = new PrismaPg(pool)

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: ['query'],
  })

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = db
  globalForPrisma.pgPool = pool
}