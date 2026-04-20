import { Pool } from 'pg'
import { env } from '../config/env'

let pool: Pool | null = null

export function getPool(): Pool {
  if (!env.databaseUrl) {
    throw new Error('Missing DATABASE_URL. Configure PostgreSQL connection string.')
  }

  if (!pool) {
    pool = new Pool({
      connectionString: env.databaseUrl,
      ssl: env.databaseUrl.includes('localhost') ? false : { rejectUnauthorized: false },
    })
  }

  return pool
}

export function getPoolOrNull(): Pool | null {
  if (!env.databaseUrl) {
    return null
  }
  return getPool()
}

export async function checkDatabaseHealth(): Promise<{ ok: boolean; error?: string }> {
  try {
    const db = getPoolOrNull()
    if (!db) {
      return { ok: true }
    }
    await db.query('SELECT 1')
    return { ok: true }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Unknown database error.' }
  }
}
