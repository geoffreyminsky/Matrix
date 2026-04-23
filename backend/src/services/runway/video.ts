import { env } from '../../config/env'
import { createRunwayClient } from './client'
import { detectRemoteMediaKind } from './mediaType'
import { waitForRunwayTaskOutput } from './task'

export type RunwayVideoInput = {
  promptText: string
  durationSeconds: number
  promptMediaUrl?: string
}

function clampDuration(seconds: number): number {
  return Math.max(5, Math.min(10, Math.round(seconds || 5)))
}

async function createVideoToVideoTask(client: any, payload: Record<string, unknown>): Promise<any> {
  const videoToVideo = client?.videoToVideo
  if (!videoToVideo || typeof videoToVideo.create !== 'function') {
    throw new Error('video_to_video is not supported by current Runway SDK version.')
  }

  const attempts: Array<Record<string, unknown>> = [payload]
  for (const attempt of attempts) {
    try {
      return videoToVideo.create(attempt)
    } catch (error) {
      if (attempt === attempts[attempts.length - 1]) throw error
    }
  }
  throw new Error('Unable to create video_to_video task.')
}

export async function TextOrImageToVideoWithGen45(input: RunwayVideoInput): Promise<string> {
  const client = createRunwayClient()
  const duration = clampDuration(input.durationSeconds)
  const promptText = input.promptText.trim()
  const model = env.runwayVideoModel as any
  const ratio = '1280:720'

  if (input.promptMediaUrl) {
    const mediaKind = detectRemoteMediaKind(input.promptMediaUrl)

    if (mediaKind === 'video') {
      const payload = {
        model,
        promptText,
        promptVideo: input.promptMediaUrl,
        duration,
      }
      const createResponse = await createVideoToVideoTask(client, payload)
      return waitForRunwayTaskOutput(client, createResponse)
    }

    const createResponse = client.imageToVideo.create({
      model,
      promptText,
      promptImage: input.promptMediaUrl,
      ratio,
      duration,
    } as any)
    return waitForRunwayTaskOutput(client, createResponse)
  }

  const createResponse = client.imageToVideo.create({
    model,
    promptText,
    ratio,
    duration,
  } as any)
  return waitForRunwayTaskOutput(client, createResponse)
}

export async function ImageToVideoWithGen4_video_turbo(input: RunwayVideoInput): Promise<string> {
  const client = createRunwayClient()
  const duration = clampDuration(input.durationSeconds)
  const promptText = input.promptText.trim()
  const model = env.runwayVideoModel as any
  const ratio = '1280:720'

  const createResponse = client.imageToVideo.create({
    model,
    promptText,
    ratio,
    duration,
  } as any)
  return waitForRunwayTaskOutput(client, createResponse)
}

export async function ImageToVideoWithGen4_video_turbo(input: RunwayVideoInput): Promise<string> {
  const client = createRunwayClient()
  const duration = clampDuration(input.durationSeconds)
  const promptText = input.promptText.trim()
  const model = env.runwayVideoModel as any
  const ratio = '1280:720'

  const createResponse = client.imageToVideo.create({
    model,
    promptText,
    ratio,
    duration,
  } as any)
  return waitForRunwayTaskOutput(client, createResponse)
}