import type { GenerateResponse } from '../../types/generation'
import { createRunwayClient } from './client'
import { summarizeRunwayTaskOutput } from './task'

type PublicFigureThreshold = 'auto' | 'low'
type DeprecatedVideoRatio = '1280:720' | '720:1280' | '1104:832' | '960:960' | '832:1104' | '1584:672' | '848:480' | '640:480'

type ImageReference = {
  type: 'image'
  uri: string
}

export type VideoToVideoGen4AlephInput = {
  model?: 'gen4_aleph'
  videoUri: string
  promptText: string
  seed?: number
  references?: ImageReference[]
  contentModeration?: { publicFigureThreshold?: PublicFigureThreshold }
  ratio?: DeprecatedVideoRatio
}

function isHttpsUri(value: string): boolean {
  return /^https:\/\/.{5,}$/.test(value)
}

function isRunwayUri(value: string): boolean {
  return /^runway:\/\/.{4,}$/.test(value)
}

function isDataVideoUri(value: string): boolean {
  return /^data:video\/.{1,}$/i.test(value)
}

function isDataImageUri(value: string): boolean {
  return /^data:image\/.{1,}$/i.test(value)
}

function isValidVideoUri(value: string): boolean {
  if (value.length < 13) return false
  if (isHttpsUri(value) && value.length <= 2048) return true
  if (isRunwayUri(value) && value.length <= 5000) return true
  if (isDataVideoUri(value) && value.length <= 16777216) return true
  return false
}

function isValidImageUri(value: string): boolean {
  if (value.length < 13) return false
  if (isHttpsUri(value) && value.length <= 2048) return true
  if (isRunwayUri(value) && value.length <= 5000) return true
  if (isDataImageUri(value) && value.length <= 5242880) return true
  return false
}

function isValidSeed(seed: number): boolean {
  return Number.isInteger(seed) && seed >= 0 && seed <= 4294967295
}

function isValidRatio(value: string): value is DeprecatedVideoRatio {
  return ['1280:720', '720:1280', '1104:832', '960:960', '832:1104', '1584:672', '848:480', '640:480'].includes(value)
}

export async function videoToVideoWithGen4Aleph(input: VideoToVideoGen4AlephInput): Promise<GenerateResponse> {
  try {
    if (input.model && input.model !== 'gen4_aleph') {
      throw new Error('model must be exactly "gen4_aleph".')
    }

    const promptText = (input.promptText || '').trim()
    if (!promptText || promptText.length > 1000) {
      throw new Error('promptText must be a non-empty string with 1 to 1000 characters.')
    }

    if (!isValidVideoUri(input.videoUri || '')) {
      throw new Error('videoUri must be a valid HTTPS URL, runway URI, or data:video URI with a supported length.')
    }

    if (typeof input.seed === 'number' && !isValidSeed(input.seed)) {
      throw new Error('seed must be an integer between 0 and 4294967295.')
    }

    const refs = Array.isArray(input.references) ? input.references : []
    if (refs.length > 1) {
      throw new Error('references supports at most one image reference.')
    }
    for (const ref of refs) {
      if (ref.type !== 'image') {
        throw new Error('references.type must be exactly "image".')
      }
      if (!isValidImageUri(ref.uri || '')) {
        throw new Error('references[].uri must be a valid HTTPS URL, runway URI, or data:image URI with a supported length.')
      }
    }

    if (
      input.contentModeration?.publicFigureThreshold &&
      input.contentModeration.publicFigureThreshold !== 'auto' &&
      input.contentModeration.publicFigureThreshold !== 'low'
    ) {
      throw new Error('contentModeration.publicFigureThreshold must be "auto" or "low".')
    }

    if (typeof input.ratio === 'string' && !isValidRatio(input.ratio)) {
      throw new Error('ratio must be one of the documented deprecated values.')
    }

    const createParams: any = {
      model: 'gen4_aleph',
      videoUri: input.videoUri,
      promptText,
    }

    if (typeof input.seed === 'number') {
      createParams.seed = input.seed
    }
    if (refs.length > 0) {
      createParams.references = refs
    }
    if (input.contentModeration) {
      createParams.contentModeration = input.contentModeration
    }
    // Deprecated by Runway, but accepted by API shape.
    if (input.ratio) {
      createParams.ratio = input.ratio
    }

    const client = createRunwayClient()
    const task = await client.videoToVideo.create(createParams).waitForTaskOutput()
    const { outputUrl, details } = summarizeRunwayTaskOutput(task)

    return {
      ok: true,
      provider: 'runway',
      status: 200,
      message: 'Runway video-to-video (gen4_aleph) generation succeeded.',
      details: details || undefined,
      outputUrl: outputUrl || undefined,
      model: 'gen4_aleph',
      taskId: (task as any)?.id,
      taskStatus: (task as any)?.status,
    }
  } catch (error) {
    return {
      ok: false,
      provider: 'runway',
      status: 500,
      message: error instanceof Error ? error.message : 'Unknown error.',
      model: 'gen4_aleph',
    }
  }
}
