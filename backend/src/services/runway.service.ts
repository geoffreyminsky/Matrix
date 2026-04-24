import type { GenerateResponse } from '../types/generation'
import { generateImageWithRunway } from './runway/image'
import { RUNWAY_IMAGE_MODELS, RUNWAY_VIDEO_MODELS } from './runway/models'
import { generateVideoWithRunway as generateVideoWithRunwayImpl, type RunwayVideoInput } from './runway/video'

export async function generateWithRunway(
  apiKey: string,
  prompt: string,
  referenceImages: Array<{ uri: string; tag?: string }>,
): Promise<GenerateResponse> {
  return generateImageWithRunway({
    apiKey,
    prompt,
    referenceImages,
  })
}

export async function generateVideoWithRunway(input: RunwayVideoInput): Promise<string> {
  return generateVideoWithRunwayImpl(input)
}

export { RUNWAY_VIDEO_MODELS, RUNWAY_IMAGE_MODELS }
export type { RunwayVideoInput }
