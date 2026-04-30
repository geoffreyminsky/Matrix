import type { TextToImageCreateParams } from '@runwayml/sdk/resources/text-to-image'
import type { GenerateResponse } from '../../types/generation'
import { createRunwayClient } from './client'
import { summarizeRunwayTaskOutput } from './task'
import { TextPlusImageToImageWithGen4imageTurbo } from './image'

/** Accepted `ratio` values for `gen4_image` text/image-to-image. */
export const GEN4_IMAGE_RATIOS = [
  '1024:1024',
  '1080:1080',
  '1168:880',
  '1360:768',
  '1440:1080',
  '1080:1440',
  '1808:768',
  '1920:1080',
  '1080:1920',
  '2112:912',
  '1280:720',
  '720:1280',
  '720:720',
  '960:720',
  '720:960',
  '1680:720',
] as const

export type Gen4ImageRatio = (typeof GEN4_IMAGE_RATIOS)[number]

type Gen4ImageTurboParams = Extract<TextToImageCreateParams, { model: 'gen4_image_turbo' }>

export type TextOrImgToImageReference = {
  uri: string
  tag?: string
}

export type TextOrImgToImageInput = {
  promptText: string
  ratio: Gen4ImageRatio
  seed?: number
  referenceImages?: TextOrImgToImageReference[]
  contentModeration?: { publicFigureThreshold?: 'auto' | 'low' }
}

export type TextOrImgToImageGen4TurboInput = {
  promptText: string
  ratio: Gen4ImageTurboParams['ratio']
  referenceImages: TextOrImgToImageReference[]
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

export function isValidTextToImageReferenceUri(uri: string): boolean {
  if (typeof uri !== 'string' || uri.length < 13) return false
  if (/^https:\/\//i.test(uri) && uri.length <= 2048) return true
  if (/^runway:\/\//i.test(uri) && uri.length <= 5000) return true
  if (/^data:image\//i.test(uri) && uri.length <= 5242880) return true
  return false
}

/** Optional tag: when present, must be 3–16 chars and match `^[a-z][a-z0-9_]+$`. */
export function isValidReferenceImageTag(tag: string | undefined): boolean {
  if (tag === undefined || tag === '') return true
  if (tag.length < 3 || tag.length > 16) return false
  return /^[a-z][a-z0-9_]+$/.test(tag)
}

function isValidSeed(seed: number): boolean {
  return Number.isInteger(seed) && seed >= 0 && seed <= 4294967295
}

function isGen4ImageRatio(value: string): value is Gen4ImageRatio {
  return (GEN4_IMAGE_RATIOS as readonly string[]).includes(value)
}

function validateGen4ImageInput(input: TextOrImgToImageInput): void {
  const promptText = (input.promptText || '').trim()
  if (!promptText || promptText.length > 1000) {
    throw new Error('promptText must be a non-empty string with 1 to 1000 characters.')
  }

  if (!isGen4ImageRatio(input.ratio)) {
    throw new Error(`ratio must be one of: ${GEN4_IMAGE_RATIOS.join(', ')}`)
  }

  if (typeof input.seed === 'number' && !isValidSeed(input.seed)) {
    throw new Error('seed must be an integer between 0 and 4294967295.')
  }

  const refs = Array.isArray(input.referenceImages) ? input.referenceImages : []
  if (refs.length > 3) {
    throw new Error('referenceImages must contain at most 3 items.')
  }

  for (const ref of refs) {
    if (!ref?.uri || typeof ref.uri !== 'string') {
      throw new Error('Each reference image must include a uri string.')
    }
    if (!isValidTextToImageReferenceUri(ref.uri)) {
      throw new Error(
        'Each uri must be a valid HTTPS URL, runway:// URI, or data:image URI within supported length limits.',
      )
    }
    if (!isValidReferenceImageTag(ref.tag)) {
      throw new Error(
        'Optional tag must be 3–16 characters and match pattern ^[a-z][a-z0-9_]+$.',
      )
    }
  }

  const threshold = input.contentModeration?.publicFigureThreshold
  if (
    threshold !== undefined &&
    threshold !== 'auto' &&
    threshold !== 'low'
  ) {
    throw new Error('contentModeration.publicFigureThreshold must be "auto" or "low".')
  }
}

/**
 * Text/image → image using Runway `gen4_image`.
 * `referenceImages` is optional (text-only); when provided, up to 3 references.
 */
export async function textOrImgToImage(input: TextOrImgToImageInput): Promise<GenerateResponse> {
  try {
    validateGen4ImageInput(input)

    const promptText = input.promptText.trim()
    const createParams: any = {
      model: 'gen4_image',
      promptText,
      ratio: input.ratio,
    }

    const refs = input.referenceImages?.filter((r) => r?.uri) ?? []
    if (refs.length > 0) {
      createParams.referenceImages = refs.map(({ uri, tag }) =>
        tag !== undefined && tag !== '' ? { uri, tag } : { uri },
      )
    }

    if (typeof input.seed === 'number') {
      createParams.seed = input.seed
    }
    if (input.contentModeration) {
      createParams.contentModeration = input.contentModeration
    }

    const client = createRunwayClient()
    const task = await client.textToImage.create(createParams).waitForTaskOutput()
    const { outputUrl, details } = summarizeRunwayTaskOutput(task)

    return {
      ok: true,
      provider: 'runway',
      status: 200,
      message: 'Runway image (gen4_image) generation succeeded.',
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

/** `gen4_image_turbo` variant; requires 1–3 reference images (see Runway docs). */
export async function textOrImgToImageGen4ImageTurbo(
  input: TextOrImgToImageGen4TurboInput,
): Promise<GenerateResponse> {
  return TextPlusImageToImageWithGen4imageTurbo(
    input.promptText,
    input.referenceImages,
    input.ratio,
    input.seed,
    input.contentModeration,
  )
}
