import type { GenerateResponse } from '../../types/generation'
import { createRunwayClient } from './client'
import { summarizeRunwayTaskOutput } from './task'
import { TextToImageCreateParams } from '@runwayml/sdk/resources/text-to-image'

export type RunwayImageInput = {
  apiKey?: string
  prompt: string
  referenceImages: Array<{ uri: string; tag?: string }>
  model?: string
}

type TextToImageToImageWithGen4imageParams = {
  model: string
  promptText: string
  ratio: string
  referenceImages?: Array<{ uri: string; tag?: string }>
  seed?: number
  contentModeration?: Object
}

type Gen4ImageTurboParams = Extract<TextToImageCreateParams, { model: 'gen4_image_turbo' }>
type Gen4ImageTurboCreateParams = Gen4ImageTurboParams & {
  seed?: number
  contentModeration?: { publicFigureThreshold?: 'auto' | 'low' }
}

function formatErrorForResponse(error: unknown): { status: number; message: string; details?: string } {
  if (error && typeof error === 'object' && typeof (error as any).status === 'number') {
    const issues = Array.isArray((error as any)?.error?.issues) ? (error as any).error.issues : []
    const issueText = issues
      .map((issue: any) => {
        const path = Array.isArray(issue?.path) ? issue.path.join('') : 'request'
        return `${path}: ${issue?.message || 'Validation failed.'}`
      })
      .join('\n')
    return {
      status: (error as any).status,
      message: (error as any)?.error?.error || (error as any)?.message || 'Runway API error.',
      details: issueText || undefined,
    }
  }
  return {
    status: 500,
    message: error instanceof Error ? error.message : 'Unknown error.',
  }
}

export async function TextOrImageToImageWithGen4image(
  prompt: string,
  referenceImages: Array<{ uri: string; tag?: string }>,
  ratio: TextToImageCreateParams['ratio'],
  seed?: number,
  contentModeration?: { publicFigureThreshold?: 'auto' | 'low' }
): Promise<GenerateResponse> {
  try {
    const createParams: any = {
      model: 'gen4_image' as const,
      promptText: prompt,
      ratio,
    }
    if (referenceImages.length > 0) {
      createParams.referenceImages = referenceImages
    }
    if (typeof seed === 'number') {
      createParams.seed = seed
    }
    if (contentModeration) {
      createParams.contentModeration = contentModeration
    }
    const client = createRunwayClient()
    const task = await client.textToImage.create(createParams as any).waitForTaskOutput()
    const { outputUrl, details } = summarizeRunwayTaskOutput(task)
    return {
      ok: true,
      provider: 'runway',
      status: 200,
      message: 'Runway image generation succeeded.',
      details: details || undefined,
      outputUrl: outputUrl || undefined,
      model: 'gen4_image',
      taskId: (task as any)?.id,
      taskStatus: (task as any)?.status,
    }
  } catch (error) {
    const formatted = formatErrorForResponse(error)
    return {
      ok: false,
      provider: 'runway',
      status: formatted.status,
      message: formatted.message,
      details: formatted.details,
      model: 'gen4_image',
    }
  }
}


export async function TextPlusImageToImageWithGen4imageTurbo(
  prompt: string,
  referenceImages: Array<{ uri: string; tag?: string }>,
  ratio: Gen4ImageTurboParams['ratio'],
  seed?: number,
  contentModeration?: { publicFigureThreshold?: 'auto' | 'low' }
): Promise<GenerateResponse> {
  try {
    // Validate required parameters
    if (typeof prompt !== 'string' || prompt.length < 1 || prompt.length > 1000) {
      throw new Error('Prompt must be a non-empty string up to 1000 characters.');
    }
    if (!Array.isArray(referenceImages) || referenceImages.length < 1 || referenceImages.length > 3) {
      throw new Error('referenceImages must be an array with 1 to 3 items.');
    }

    // Optionally, further validate each reference image's URI, but we rely on the API for brevity

    const createParams: Gen4ImageTurboCreateParams = {
      model: 'gen4_image_turbo',
      promptText: prompt,
      ratio,
      referenceImages,
    }

    if (typeof seed === 'number') {
      createParams.seed = seed
    }
    if (contentModeration) {
      createParams.contentModeration = contentModeration
    }

    const client = createRunwayClient()
    const task = await client.textToImage.create(createParams as any).waitForTaskOutput()
    const { outputUrl, details } = summarizeRunwayTaskOutput(task)

    return {
      ok: true,
      provider: 'runway',
      status: 200,
      message: 'Runway image (gen4_image_turbo) generation succeeded.',
      details: details || undefined,
      outputUrl: outputUrl || undefined,
      model: 'gen4_image_turbo',
      taskId: (task as any)?.id,
      taskStatus: (task as any)?.status,
    }
  } catch (error) {
    const formatted = formatErrorForResponse(error)
    return {
      ok: false,
      provider: 'runway',
      status: formatted.status,
      message: formatted.message,
      details: formatted.details,
      model: 'gen4_image_turbo',
    }
  }
}
