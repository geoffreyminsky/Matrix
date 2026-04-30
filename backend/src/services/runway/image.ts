import { TaskFailedError } from '@runwayml/sdk'
import { env } from '../../config/env'
import type { GenerateResponse } from '../../types/generation'
import { sanitizeErrorMessage } from '../../utils/sanitize'
import { createRunwayClient } from './client'
import { normalizeRunwayImageModel, type RunwayImageModel } from './models'
import { waitForRunwayTaskOutput } from './task'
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
    const client = createRunwayClient()
    const task = await client.textToImage.create(createParams as any).waitForTaskOutput()
    const output = Array.isArray(task?.output) ? task.output : []
    return {
      ok: true,
      provider: 'runway',
      status: 200,
      message: 'Runway image generation succeeded.',
      details: output.length > 0 ? output.join('\n') : '',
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
