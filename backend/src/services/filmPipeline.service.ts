import { getProjectById, saveProject } from '../db/studio.repository'
import type { FilmAssemblyState, StoryProject } from '../types/studio'
import { env } from '../config/env'
import { assembleSceneVideos } from './filmAssembly.service'
import { generateSceneVideoClip } from './sceneVideo.service'

const activePipelines = new Set<string>()

function nowIso(): string {
  return new Date().toISOString()
}

function idleAssembly(totalScenes: number): FilmAssemblyState {
  return {
    status: 'idle',
    completedScenes: 0,
    totalScenes,
  }
}

async function updateAssembly(project: StoryProject, patch: Partial<FilmAssemblyState>): Promise<StoryProject> {
  const next: StoryProject = {
    ...project,
    filmAssembly: {
      ...(project.filmAssembly || idleAssembly(project.scenes.length)),
      ...patch,
      updatedAt: nowIso(),
    },
    updatedAt: nowIso(),
  }
  await saveProject(next)
  return next
}

async function runPipeline(projectId: string): Promise<void> {
  let project = await getProjectById(projectId)
  if (!project || project.scenes.length === 0) return

  const totalScenes = project.scenes.length
  const startedAt = nowIso()

  project = await updateAssembly(project, {
    status: 'generating_scenes',
    completedScenes: 0,
    totalScenes,
    startedAt,
    error: undefined,
    finalFilmUrl: undefined,
    totalDurationSeconds: undefined,
  })

  const videoUrls: string[] = []

  try {
    for (let index = 0; index < project.scenes.length; index++) {
      const scene = project.scenes[index]

      if (scene.videoUrl?.trim() && scene.videoStatus === 'ready') {
        videoUrls.push(scene.videoUrl.trim())
        project = await updateAssembly(project, {
          status: 'generating_scenes',
          completedScenes: index + 1,
          totalScenes,
        })
        continue
      }

      let nextScene: (typeof project.scenes)[number] = {
        ...scene,
        videoStatus: 'generating',
        videoError: undefined,
      }

      project = {
        ...project,
        scenes: project.scenes.map((entry, i) => (i === index ? nextScene : entry)),
      }
      await saveProject(project)

      try {
        const result = await generateSceneVideoClip(scene, project.characters)
        videoUrls.push(result.videoUrl)
        nextScene = {
          ...nextScene,
          imageUrl: result.imageUrl,
          videoUrl: result.videoUrl,
          durationSeconds: result.durationSeconds,
          videoStatus: 'ready',
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Scene video generation failed.'
        nextScene = { ...nextScene, videoStatus: 'failed', videoError: message }
        project = {
          ...project,
          scenes: project.scenes.map((entry, i) => (i === index ? nextScene : entry)),
        }
        await saveProject(project)
        throw new Error(`Scene ${index + 1} (${scene.title}): ${message}`)
      }

      project = {
        ...project,
        scenes: project.scenes.map((entry, i) => (i === index ? nextScene : entry)),
      }
      project = await updateAssembly(project, {
        status: 'generating_scenes',
        completedScenes: index + 1,
        totalScenes,
      })
    }

    project = await updateAssembly(project, {
      status: 'assembling',
      completedScenes: totalScenes,
      totalScenes,
    })

    const assembled = await assembleSceneVideos(videoUrls, projectId, env.sceneClipDurationSeconds)

    await updateAssembly(project, {
      status: 'completed',
      completedScenes: totalScenes,
      totalScenes,
      finalFilmUrl: assembled.finalFilmUrl,
      totalDurationSeconds: assembled.totalDurationSeconds,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Film pipeline failed.'
    const latest = await getProjectById(projectId)
    if (latest) {
      await updateAssembly(latest, {
        status: 'failed',
        error: message,
        completedScenes: videoUrls.length,
        totalScenes,
      })
    }
  }
}

export function isPipelineRunning(projectId: string): boolean {
  return activePipelines.has(projectId)
}

export function startFilmPipeline(projectId: string): void {
  if (activePipelines.has(projectId)) return
  activePipelines.add(projectId)
  void runPipeline(projectId).finally(() => {
    activePipelines.delete(projectId)
  })
}
