import { env } from '../../config/env'
import { createRunwayClient } from './client'
import { detectRemoteMediaKind } from './mediaType'
import { waitForRunwayTaskOutput } from './task'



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

export async function ImageToVideoWithGen4_turbo(input: RunwayVideoInput): Promise<string> {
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

export async function VideoPlusTextOrImageToVideoWithGen4_aleph(input: RunwayVideoInput): Promise<string> {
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

export async function ImageOrVideoToVideoWithAct2(input: RunwayVideoInput): Promise<string> {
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

export async function TextOrImageToVideoWithVeo3(input: RunwayVideoInput): Promise<string> {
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

export async function TextOrImageToVideoWithVeo31(input: RunwayVideoInput): Promise<string> {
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

export async function TextOrImageToVideoWithVeo31_fast(input: RunwayVideoInput): Promise<string> {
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

