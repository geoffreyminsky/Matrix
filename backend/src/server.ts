import { env } from './config/env'
import { app } from './app'
import { sanitizeErrorMessage } from './utils/sanitize'

app.listen(env.port, () => {
  console.log(`Matrix backend running on http://localhost:${env.port}`)
})

process.on('unhandledRejection', (error) => {
  const message = sanitizeErrorMessage(
    error instanceof Error ? error.message : String(error),
    'Unhandled rejection',
  )
  console.error(`[unhandledRejection] ${message}`)
})
