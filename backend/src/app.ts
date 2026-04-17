import cors from 'cors'
import express from 'express'
import { generationRouter } from './routes/generation.route'
import { healthRouter } from './routes/health.route'

const app = express()

app.use(cors())
app.use(express.json({ limit: '1mb' }))

app.use('/api/generate', generationRouter)
app.use('/api/health', healthRouter)

export { app }
