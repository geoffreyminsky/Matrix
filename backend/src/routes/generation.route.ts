import { Router } from 'express'
import { generateOpenAIHandler, generateRunwayHandler } from '../controllers/generation.controller'

const generationRouter = Router()

generationRouter.post('/openai', generateOpenAIHandler)
generationRouter.post('/runway', generateRunwayHandler)

export { generationRouter }
