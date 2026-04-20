import { env } from './config/env'
import { ensureStudioSchema } from './db/studio.repository'
import { startJobWorker } from './services/jobWorker.service'
import { app } from './app'
import { sanitizeErrorMessage } from './utils/sanitize'

async function startServer() {
  try {
    await ensureStudioSchema()
  } catch (error) {
    const message = sanitizeErrorMessage(
      error instanceof Error ? error.message : String(error),
      'Database initialization failed',
    )
    console.warn(`[startup] ${message}. Continuing without DB connectivity.`)
  }
  startJobWorker()

  app.listen(env.port, () => {
    console.log(`Matrix backend running on http://localhost:${env.port}`)
  })
}

startServer().catch((error) => {
  const message = sanitizeErrorMessage(
    error instanceof Error ? error.message : String(error),
    'Failed to start server',
  )
  console.error(`[startup] ${message}`)
  process.exit(1)
})

process.on('unhandledRejection', (error) => {
  const message = sanitizeErrorMessage(
    error instanceof Error ? error.message : String(error),
    'Unhandled rejection',
  )
  console.error(`[unhandledRejection] ${message}`)
})
