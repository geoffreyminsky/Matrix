import cors from 'cors'
import express from 'express'
import { basicRateLimit } from './middleware/rateLimit'
import { generationRouter } from './routes/generation.route'
import { healthRouter } from './routes/health.route'
import { studioRouter } from './routes/studio.route'

const app = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(basicRateLimit)

app.use('/api/generate', generationRouter)
app.use('/api/health', healthRouter)
app.use('/api/v1', studioRouter)

export { app }
