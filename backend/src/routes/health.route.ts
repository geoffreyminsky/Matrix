import { Router } from 'express'
import { checkDatabaseHealth } from '../db/pool'

const healthRouter = Router()

healthRouter.get('/', async (_req, res) => {
  const dbHealth = await checkDatabaseHealth()
  res.json({
    ok: dbHealth.ok,
    db: dbHealth.ok ? 'connected' : 'disconnected',
    dbError: dbHealth.error,
  })
})

export { healthRouter }
