import { readFile } from 'fs/promises'
import { resolve } from 'path'
import { getPoolOrNull } from './pool'

async function main() {
  const db = getPoolOrNull()
  if (!db) {
    console.log('Skipping migrations: DATABASE_URL is not configured.')
    return
  }

  const sqlPath = resolve(process.cwd(), 'src/db/migrations/001_full_film_studio.sql')
  const sql = await readFile(sqlPath, 'utf8')
  await db.query(sql)
  console.log('Migration applied: 001_full_film_studio.sql')
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error))
  process.exit(1)
})

