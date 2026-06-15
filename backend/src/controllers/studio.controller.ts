import type { Request, Response } from 'express'
import { unlink } from 'fs/promises'
import { env } from '../config/env'
import { getProjectById, saveProject } from '../db/studio.repository'
import { generateSceneKeyframe } from '../services/sceneImage.service'
import { isPipelineRunning, startFilmPipeline } from '../services/filmPipeline.service'
import { generateSceneVideoClip } from '../services/sceneVideo.service'
import { estimateFilmRuntimeMinutes, splitStoryIntoScenes } from '../services/storyPlanner.service'
import { uploadToCloudinary } from '../services/upload.service'
import { generateOutputVideo, generateRemixVideo } from '../services/videoGeneration.service'
import type { StoryProject } from '../types/studio'
import { createId } from '../utils/id'
import {
  readBackgroundMappings,
  readCharacterMappings,
  readExpressionMappings,
  readProjectTitle,
  readRemixConfig,
  readStory,
  readUploadPayload,
  readVideoOutputConfig,
} from '../validators/studio.validator'

function nowIso(): string {
  return new Date().toISOString()
}

function readParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] || ''
  return value || ''
}

async function loadProjectOr404(projectId: string, res: Response): Promise<StoryProject | null> {
  const project = await getProjectById(projectId);
  if (!project) {
    res.status(404).json({ ok: false, message: 'Project not found.' })
    return null
  }
  return project
}

export async function createProjectHandler(req: Request, res: Response) {
  const now = nowIso()
  const project: StoryProject = {
    id: createId('project'),
    title: readProjectTitle(req),
    story: '',
    characters: [],
    scenes: [],
    backgrounds: [],
    expressions: [],
    remix: null,
    videoOutput: null,
    filmAssembly: null,
    createdAt: now,
    updatedAt: now,
  }

  await saveProject(project)
  return res.status(201).json({ ok: true, project })
}

export async function getProjectHandler(req: Request, res: Response) {
  const projectId = readParam(req.params.projectId)
  const project = await loadProjectOr404(projectId, res)
  if (!project) return
  return res.json({ ok: true, project })
}

export async function saveStoryHandler(req: Request, res: Response) {
  const projectId = readParam(req.params.projectId)
  const project = await loadProjectOr404(projectId, res)
  if (!project) return

  const story = readStory(req)
  const title = readProjectTitle(req)
  if (!title.trim()) {
    return res.status(400).json({ ok: false, message: 'Story title is required.' })
  }
  if (story.length < 50) {
    return res.status(400).json({ ok: false, message: 'Story must be at least 50 characters long.' })
  }

  const updated: StoryProject = { ...project, title, story, updatedAt: nowIso() }
  await saveProject(updated)
  return res.json({ ok: true, project: updated })
}

export async function splitScenesHandler(req: Request, res: Response) {
  const projectId = readParam(req.params.projectId)
  const project = await loadProjectOr404(projectId, res)
  if (!project) return
  if (project.story.length < 50) {
    return res.status(400).json({ ok: false, message: 'Save a story with at least 50 characters before extraction.' })
  }

  try {
    const plan = await splitStoryIntoScenes(project.story)
    const updated: StoryProject = {
      ...project,
      title: plan.title || project.title,
      characters: plan.characters,
      scenes: plan.scenes,
      filmAssembly: null,
      updatedAt: nowIso(),
    }
    await saveProject(updated)
    const estimatedMinutes = estimateFilmRuntimeMinutes(updated.scenes.length)
    return res.json({ ok: true, project: updated, estimatedMinutes })
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: error instanceof Error ? error.message : 'Failed to split story into scenes.',
    })
  }
}

export async function mapCharactersHandler(req: Request, res: Response) {
  const projectId = readParam(req.params.projectId)
  const project = await loadProjectOr404(projectId, res)
  if (!project) return

  const mappings = readCharacterMappings(req)
  const nextCharacters = project.characters.map((character) => {
    const mapping = mappings.find((entry) => entry.id === character.id)
    if (!mapping) return character
    return {
      ...character,
      voiceProfile: mapping.voiceProfile,
      language: mapping.language,
      lipSync: mapping.lipSync,
      assets: mapping.assets,
    }
  })

  const updated: StoryProject = { ...project, characters: nextCharacters, updatedAt: nowIso() }
  await saveProject(updated)
  return res.json({ ok: true, project: updated })
}

export async function generateSceneImageHandler(req: Request, res: Response) {
  const projectId = readParam(req.params.projectId)
  const sceneId = readParam(req.params.sceneId)
  const project = await loadProjectOr404(projectId, res)
  if (!project) return

  const scene = project.scenes.find((entry) => entry.id === sceneId)
  if (!scene) {
    return res.status(404).json({ ok: false, message: 'Scene not found.' })
  }

  try {
    const imageUrl = await generateSceneKeyframe(scene, project.characters)
    const updated: StoryProject = {
      ...project,
      scenes: project.scenes.map((entry) => (entry.id === sceneId ? { ...entry, imageUrl } : entry)),
      updatedAt: nowIso(),
    }
    await saveProject(updated)
    return res.json({ ok: true, project: updated, sceneId, imageUrl })
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: error instanceof Error ? error.message : 'Failed to generate scene image.',
    })
  }
}

export async function mapBackgroundsHandler(req: Request, res: Response) {
  const projectId = readParam(req.params.projectId)
  const project = await loadProjectOr404(projectId, res)
  if (!project) return
  const updated: StoryProject = {
    ...project,
    backgrounds: readBackgroundMappings(req),
    updatedAt: nowIso(),
  }
  await saveProject(updated)
  return res.json({ ok: true, project: updated })
}

export async function mapExpressionsHandler(req: Request, res: Response) {
  const projectId = readParam(req.params.projectId)
  const project = await loadProjectOr404(projectId, res)
  if (!project) return
  const updated: StoryProject = {
    ...project,
    expressions: readExpressionMappings(req),
    updatedAt: nowIso(),
  }
  await saveProject(updated)
  return res.json({ ok: true, project: updated })
}

export async function generateSceneVideoHandler(req: Request, res: Response) {
  const projectId = readParam(req.params.projectId)
  const sceneId = readParam(req.params.sceneId)
  const project = await loadProjectOr404(projectId, res)
  if (!project) return

  const scene = project.scenes.find((entry) => entry.id === sceneId)
  if (!scene) {
    return res.status(404).json({ ok: false, message: 'Scene not found.' })
  }

  try {
    const result = await generateSceneVideoClip(scene, project.characters)
    const updated: StoryProject = {
      ...project,
      scenes: project.scenes.map((entry) =>
        entry.id === sceneId
          ? {
              ...entry,
              imageUrl: result.imageUrl,
              videoUrl: result.videoUrl,
              durationSeconds: result.durationSeconds,
              videoStatus: 'ready',
              videoError: undefined,
            }
          : entry,
      ),
      updatedAt: nowIso(),
    }
    await saveProject(updated)
    return res.json({ ok: true, project: updated, sceneId, videoUrl: result.videoUrl })
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: error instanceof Error ? error.message : 'Failed to generate scene video.',
    })
  }
}

export async function startFilmBuildHandler(req: Request, res: Response) {
  const projectId = readParam(req.params.projectId)
  const project = await loadProjectOr404(projectId, res)
  if (!project) return

  if (project.scenes.length < env.minFilmScenes) {
    return res.status(400).json({
      ok: false,
      message: `Need at least ${env.minFilmScenes} scenes for a 10+ minute film. Re-extract scenes from a longer story.`,
    })
  }

  if (isPipelineRunning(projectId)) {
    return res.status(409).json({ ok: false, message: 'Film build is already in progress.' })
  }

  if (
    project.filmAssembly?.status === 'generating_scenes' ||
    project.filmAssembly?.status === 'assembling'
  ) {
    return res.status(409).json({ ok: false, message: 'Film build is already in progress.' })
  }

  startFilmPipeline(projectId)

  const estimatedMinutes = estimateFilmRuntimeMinutes(project.scenes.length)
  return res.status(202).json({
    ok: true,
    message: `Building ~${estimatedMinutes} minute film from ${project.scenes.length} scenes.`,
    estimatedMinutes,
    sceneCount: project.scenes.length,
  })
}

export async function createRemixHandler(req: Request, res: Response) {
  const projectId = readParam(req.params.projectId)
  const project = await loadProjectOr404(projectId, res)
  if (!project) return
  const config = readRemixConfig(req)
  if (!config.prompt.trim()) {
    return res.status(400).json({ ok: false, message: 'Remix prompt is required.' })
  }
  if (config.assets.length < 2) {
    return res.status(400).json({ ok: false, message: 'Remix requires 2 to 20 video assets.' })
  }

  const updatedProject: StoryProject = { ...project, remix: config, updatedAt: nowIso() }
  await saveProject(updatedProject)

  try {
    const outputUrl = await generateRemixVideo(config)
    return res.json({ ok: true, outputUrl, project: updatedProject })
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: error instanceof Error ? error.message : 'Failed to generate remix video.',
    })
  }
}

export async function createVideoOutputHandler(req: Request, res: Response) {
  const projectId = readParam(req.params.projectId)
  const project = await loadProjectOr404(projectId, res)
  if (!project) return
  const config = readVideoOutputConfig(req)
  if (!config.prompt.trim()) {
    return res.status(400).json({ ok: false, message: 'Video output prompt is required.' })
  }
  if (config.assets.length < 1) {
    return res.status(400).json({ ok: false, message: 'Video Output requires at least one media asset.' })
  }

  const updatedProject: StoryProject = { ...project, videoOutput: config, updatedAt: nowIso() }
  await saveProject(updatedProject)

  try {
    const outputUrl = await generateOutputVideo(config)
    return res.json({ ok: true, outputUrl, project: updatedProject })
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: error instanceof Error ? error.message : 'Failed to generate output video.',
    })
  }
}

export async function createPresignHandler(req: Request, res: Response) {
  const payload = readUploadPayload(req)
  if (!payload.projectId || !payload.flow) {
    return res.status(400).json({ ok: false, message: 'projectId and flow are required.' })
  }

  const file =
    (req as any).files?.image?.[0] ||
    (req as any).files?.video?.[0] ||
    (req as any).files?.file?.[0]
  if (!file?.path || !file?.originalname) {
    return res.status(400).json({ ok: false, message: 'No file uploaded.' })
  }

  try {
    const uploaded = await uploadToCloudinary({
      projectId: payload.projectId,
      flow: payload.flow,
      filePath: file.path,
      originalName: file.originalname,
    })
    return res.json({ ok: true, ...uploaded })
  } catch (error) {
    console.error('[uploads/media]', error)
    return res.status(500).json({
      ok: false,
      message: error instanceof Error ? error.message : 'Unable to upload media.',
    })
  } finally {
    try {
      await unlink(file.path)
    } catch {
      // temp cleanup best-effort
    }
  }
}
