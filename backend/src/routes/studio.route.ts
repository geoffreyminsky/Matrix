import { Router } from 'express'
import {
  createPresignHandler,
  createProjectHandler,
  createRemixJobHandler,
  createVideoOutputJobHandler,
  getJobHandler,
  getProjectHandler,
  mapBackgroundsHandler,
  mapCharactersHandler,
  mapExpressionsHandler,
  saveStoryHandler,
  splitScenesHandler,
} from '../controllers/studio.controller'

const studioRouter = Router()

studioRouter.post('/projects', createProjectHandler)
studioRouter.get('/projects/:projectId', getProjectHandler)
studioRouter.post('/projects/:projectId/story', saveStoryHandler)
studioRouter.post('/projects/:projectId/story/split-scenes', splitScenesHandler)
studioRouter.post('/projects/:projectId/characters/map', mapCharactersHandler)
studioRouter.post('/projects/:projectId/backgrounds/map', mapBackgroundsHandler)
studioRouter.post('/projects/:projectId/expressions/map', mapExpressionsHandler)
studioRouter.post('/projects/:projectId/remix/jobs', createRemixJobHandler)
studioRouter.post('/projects/:projectId/video-output/jobs', createVideoOutputJobHandler)
studioRouter.get('/jobs/:jobId', getJobHandler)
studioRouter.post('/uploads/presign', createPresignHandler)

export { studioRouter }

