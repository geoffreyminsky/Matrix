import type { TextToVideoCreateParams } from '@runwayml/sdk/resources/text-to-video'
import type { GenerateResponse } from '../../types/generation'
import { createRunwayClient } from './client'
import { summarizeRunwayTaskOutput } from './task'

type Gen45TextToVideoParams = Extract<TextToVideoCreateParams, { model: 'gen4.5' }>
type Gen45TextToVideoRatio = Gen45TextToVideoParams['ratio']
type Gen45TextToVideoDuration = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10

export type TextToVideoGen45Input = {
  promptText: string
  ratio: Gen45TextToVideoRatio
  duration: Gen45TextToVideoDuration
  seed?: number
  contentModeration?: { publicFigureThreshold?: 'auto' | 'low' }
}

function isValidSeed(seed: number): boolean {
  return Number.isInteger(seed) && seed >= 0 && seed <= 4294967295
}

export async function textToVideoWithGen45(input: TextToVideoGen45Input): Promise<GenerateResponse> {
  try {
    const promptText = (input.promptText || '').trim()
    if (!promptText || promptText.length > 1000) {
      throw new Error('promptText must be a non-empty string with 1 to 1000 characters.')
    }

    if (input.ratio !== '1280:720' && input.ratio !== '720:1280') {
      throw new Error('ratio must be either "1280:720" or "720:1280".')
    }

    if (!Number.isInteger(input.duration) || input.duration < 2 || input.duration > 10) {
      throw new Error('duration must be an integer between 2 and 10.')
    }

    if (typeof input.seed === 'number' && !isValidSeed(input.seed)) {
      throw new Error('seed must be an integer between 0 and 4294967295.')
    }

    const createParams: any = {
      model: 'gen4.5',
      promptText,
      ratio: input.ratio,
      duration: input.duration,
    }

    if (typeof input.seed === 'number') {
      createParams.seed = input.seed
    }
    if (input.contentModeration) {
      createParams.contentModeration = input.contentModeration
    }

    const client = createRunwayClient()
    const task = await client.textToVideo.create(createParams).waitForTaskOutput()
    const { outputUrl, details } = summarizeRunwayTaskOutput(task)

    return {
      ok: true,
      provider: 'runway',
      status: 200,
      message: 'Runway text-to-video (gen4.5) generation succeeded.',
      details: details || undefined,
      outputUrl: outputUrl || undefined,
      model: 'gen4.5',
      taskId: (task as any)?.id,
      taskStatus: (task as any)?.status,
    }
  } catch (error) {
    return {
      ok: false,
      provider: 'runway',
      status: 500,
      message: error instanceof Error ? error.message : 'Unknown error.',
      model: 'gen4.5',
    }
  }
}


export type TextToVideoVeo3Input = {
  promptText: string
  duration: 8
  ratio: "1280:720" | "720:1280" | "1080:1920" | "1920:1080"
}

export async function textToVideoWithVeo3(input: TextToVideoVeo3Input): Promise<GenerateResponse> {
  // Validate promptText
  if (typeof input.promptText !== 'string' || input.promptText.length < 1 || input.promptText.length > 1000) {
    return {
      ok: false,
      provider: 'runway',
      status: 400,
      message: 'promptText must be a non-empty string up to 1000 characters.',
      model: 'veo3',
    }
  }

  // Validate duration
  if (input.duration !== 8) {
    return {
      ok: false,
      provider: 'runway',
      status: 400,
      message: 'duration must be exactly 8 seconds for veo3.',
      model: 'veo3',
    }
  }

  // Validate ratio
  const allowedRatios = ["1280:720", "720:1280", "1080:1920", "1920:1080"];
  if (!allowedRatios.includes(input.ratio)) {
    return {
      ok: false,
      provider: 'runway',
      status: 400,
      message: `ratio must be one of: ${allowedRatios.join(', ')}.`,
      model: 'veo3',
    }
  }

  try {
    const createParams: TextToVideoCreateParams = {
      model: 'veo3',
      promptText: input.promptText,
      duration: 8,
      ratio: input.ratio,
    }
    const client = createRunwayClient()
    const task = await client.textToVideo.create(createParams).waitForTaskOutput()
    const { outputUrl, details } = summarizeRunwayTaskOutput(task)
    return {
      ok: true,
      provider: 'runway',
      status: 200,
      message: 'Runway text-to-video (veo3) generation succeeded.',
      details: details || undefined,
      outputUrl: outputUrl || undefined,
      model: 'veo3',
      taskId: (task as any)?.id,
      taskStatus: (task as any)?.status,
    }
  } catch (error) {
    return {
      ok: false,
      provider: 'runway',
      status: 500,
      message: error instanceof Error ? error.message : 'Unknown error.',
      model: 'veo3',
    }
  }
}



export type TextToVideoGenVeo31FastInput = {
  promptText: string
  ratio: "1280:720" | "720:1280" | "1080:1920" | "1920:1080"
  audio?: boolean
  duration: 4 | 6 | 8
}

export async function textToVideoWithVeo31Fast(
  input: TextToVideoGenVeo31FastInput
): Promise<GenerateResponse> {
  // Validate promptText
  if (typeof input.promptText !== 'string' || input.promptText.length < 1 || input.promptText.length > 1000) {
    return {
      ok: false,
      provider: 'runway',
      status: 400,
      message: 'promptText must be a non-empty string up to 1000 characters.',
      model: 'veo3.1_fast',
    }
  }

  // Validate ratio
  const allowedRatios = ["1280:720", "720:1280", "1080:1920", "1920:1080"];
  if (!allowedRatios.includes(input.ratio)) {
    return {
      ok: false,
      provider: 'runway',
      status: 400,
      message: `ratio must be one of: ${allowedRatios.join(', ')}.`,
      model: 'veo3.1_fast',
    }
  }

  // Validate duration
  const allowedDurations = [4, 6, 8]
  if (!allowedDurations.includes(input.duration)) {
    return {
      ok: false,
      provider: 'runway',
      status: 400,
      message: `duration must be one of: ${allowedDurations.join(', ')} seconds.`,
      model: 'veo3.1_fast',
    }
  }

  try {
    const createParams: any = {
      model: 'veo3.1_fast',
      promptText: input.promptText,
      ratio: input.ratio,
      duration: input.duration,
      // audio is optional, default true if not specified
      ...(typeof input.audio === 'boolean' ? { audio: input.audio } : { audio: true }),
    }
    const client = createRunwayClient()
    const task = await client.textToVideo.create(createParams).waitForTaskOutput()
    const { outputUrl, details } = summarizeRunwayTaskOutput(task)
    return {
      ok: true,
      provider: 'runway',
      status: 200,
      message: 'Runway text-to-video (veo3.1_fast) generation succeeded.',
      details: details || undefined,
      outputUrl: outputUrl || undefined,
      model: 'veo3.1_fast',
      taskId: (task as any)?.id,
      taskStatus: (task as any)?.status,
    }
  } catch (error) {
    return {
      ok: false,
      provider: 'runway',
      status: 500,
      message: error instanceof Error ? error.message : 'Unknown error.',
      model: 'veo3.1_fast',
    }
  }
}