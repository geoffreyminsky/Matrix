import { env } from '../../config/env'
import { createRunwayClient } from './client'
import { detectRemoteMediaKind } from './mediaType'
import { normalizeRunwayVideoModel, type RunwayVideoModel } from './models'
import { waitForRunwayTaskOutput } from './task'

export type RunwayVideoInput = {
  promptText: string
  durationSeconds: number
  promptMediaUrl?: string
  model?: string
}

function clampDuration(seconds: number): number {
  return Math.max(5, Math.min(10, Math.round(seconds || 5)))
}

async function createVideoToVideoTask(client: ReturnType<typeof createRunwayClient>, payload: Record<string, unknown>) {
  const videoToVideo = (client as any).videoToVideo
  if (!videoToVideo || typeof videoToVideo.create !== 'function') {
    throw new Error('video_to_video is not supported by current Runway SDK version.')
  }
  return videoToVideo.create(payload)
}

async function runTextOrImageToVideo(
  client: ReturnType<typeof createRunwayClient>,
  model: RunwayVideoModel,
  promptText: string,
  duration: number,
  promptMediaUrl?: string,
): Promise<string> {
  const ratio = '1280:720'
  if (promptMediaUrl) {
    const createResponse = client.imageToVideo.create({
      model,
      promptText,
      promptImage: promptMediaUrl,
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

async function runVideoToVideo(
  client: ReturnType<typeof createRunwayClient>,
  model: RunwayVideoModel,
  promptText: string,
  duration: number,
  promptVideo: string,
): Promise<string> {
  const createResponse = await createVideoToVideoTask(client, {
    model,
    promptText,
    promptVideo,
    duration,
  })
  return waitForRunwayTaskOutput(client, createResponse)
}

const VIDEO_MODEL_HANDLERS: Record<
  RunwayVideoModel,
  (args: {
    client: ReturnType<typeof createRunwayClient>
    promptText: string
    duration: number
    promptMediaUrl?: string
    mediaKind: ReturnType<typeof detectRemoteMediaKind>
  }) => Promise<string>
> = {
  'gen4.5': async ({ client, promptText, duration, promptMediaUrl, mediaKind }) => {
    if (promptMediaUrl && mediaKind === 'video') {
      return runVideoToVideo(client, 'gen4.5', promptText, duration, promptMediaUrl)
    }
    return runTextOrImageToVideo(client, 'gen4.5', promptText, duration, promptMediaUrl)
  },
  gen4_turbo: async ({ client, promptText, duration, promptMediaUrl }) =>
    runTextOrImageToVideo(client, 'gen4_turbo', promptText, duration, promptMediaUrl),
  gen4_aleph: async ({ client, promptText, duration, promptMediaUrl, mediaKind }) => {
    if (promptMediaUrl && mediaKind === 'video') {
      return runVideoToVideo(client, 'gen4_aleph', promptText, duration, promptMediaUrl)
    }
    return runTextOrImageToVideo(client, 'gen4_aleph', promptText, duration, promptMediaUrl)
  },
  act_two: async ({ client, promptText, duration, promptMediaUrl, mediaKind }) => {
    if (promptMediaUrl && mediaKind === 'video') {
      return runVideoToVideo(client, 'act_two', promptText, duration, promptMediaUrl)
    }
    return runTextOrImageToVideo(client, 'act_two', promptText, duration, promptMediaUrl)
  },
  veo3: async ({ client, promptText, duration, promptMediaUrl }) =>
    runTextOrImageToVideo(client, 'veo3', promptText, duration, promptMediaUrl),
  'veo3.1': async ({ client, promptText, duration, promptMediaUrl }) =>
    runTextOrImageToVideo(client, 'veo3.1', promptText, duration, promptMediaUrl),
  'veo3.1_fast': async ({ client, promptText, duration, promptMediaUrl }) =>
    runTextOrImageToVideo(client, 'veo3.1_fast', promptText, duration, promptMediaUrl),
}

export async function generateVideoWithRunway(input: RunwayVideoInput): Promise<string> {
  const client = createRunwayClient()
  const promptText = input.promptText.trim()
  const duration = clampDuration(input.durationSeconds)
  const model = normalizeRunwayVideoModel(input.model || env.runwayVideoModel)
  const mediaKind = input.promptMediaUrl ? detectRemoteMediaKind(input.promptMediaUrl) : 'unknown'

  const handler = VIDEO_MODEL_HANDLERS[model]
  return handler({
    client,
    promptText,
    duration,
    promptMediaUrl: input.promptMediaUrl,
    mediaKind,
  })
}

