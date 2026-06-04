import { Router } from 'express'
import {
  createPresignHandler,
  createProjectHandler,
  createRemixJobHandler,
  createVideoOutputJobHandler,
  generateSceneImageHandler,
  getJobHandler,
  getProjectHandler,
  mapBackgroundsHandler,
  mapCharactersHandler,
  mapExpressionsHandler,
  saveStoryHandler,
  splitScenesHandler,
} from '../controllers/studio.controller'
import { uploadMiddleware } from '../middleware/upload.middleware'

const studioRouter = Router()

studioRouter.post('/projects', createProjectHandler)
studioRouter.get('/projects/:projectId', getProjectHandler)
studioRouter.post('/projects/:projectId/story', saveStoryHandler)
studioRouter.post('/projects/:projectId/story/split-scenes', splitScenesHandler)
studioRouter.post('/projects/:projectId/scenes/:sceneId/image', generateSceneImageHandler)
studioRouter.post('/projects/:projectId/characters/map', mapCharactersHandler)
studioRouter.post('/projects/:projectId/backgrounds/map', mapBackgroundsHandler)
studioRouter.post('/projects/:projectId/expressions/map', mapExpressionsHandler)
studioRouter.post('/projects/:projectId/remix/jobs', createRemixJobHandler)
studioRouter.post('/projects/:projectId/video-output/jobs', createVideoOutputJobHandler)
studioRouter.get('/jobs/:jobId', getJobHandler)
const mediaUploadFields = uploadMiddleware.fields([
  { name: 'image', maxCount: 1 },
  { name: 'video', maxCount: 1 },
  { name: 'file', maxCount: 1 },
])

studioRouter.post('/uploads/media', mediaUploadFields, createPresignHandler)
studioRouter.post('/uploads/presign', mediaUploadFields, createPresignHandler)

export { studioRouter }

