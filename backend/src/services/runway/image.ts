import { TaskFailedError } from '@runwayml/sdk'
import { env } from '../../config/env'
import type { GenerateResponse } from '../../types/generation'
import { sanitizeErrorMessage } from '../../utils/sanitize'
import { createRunwayClient } from './client'
import { normalizeRunwayImageModel, type RunwayImageModel } from './models'
import { waitForRunwayTaskOutput } from './task'

export type RunwayImageInput = {
  apiKey?: string
  prompt: string
  referenceImages: Array<{ uri: string; tag?: string }>
  model?: string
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

async function generateImageByModel(input: RunwayImageInput, model: RunwayImageModel): Promise<GenerateResponse> {
  const client = createRunwayClient(input.apiKey)
  const createParams: Record<string, unknown> = {
    model,
    promptText: input.prompt,
    ratio: '1536:672',
  }
  if (input.referenceImages.length > 0) {
    createParams.referenceImages = input.referenceImages
  }

  const createResponse = client.textToImage.create(createParams as any)
  const outputUrl = await waitForRunwayTaskOutput(client, createResponse)
  return {
    ok: true,
    provider: 'runway',
    status: 200,
    message: 'Runway image generation succeeded.',
    details: outputUrl,
    model,
  }
}

export async function generateImageWithRunway(input: RunwayImageInput): Promise<GenerateResponse> {
  try {
    const requestedModel = input.model || env.runwayModel
    const model = normalizeRunwayImageModel(requestedModel)
    return await generateImageByModel(input, model)
  } catch (error) {
    if (error instanceof TaskFailedError) {
      return {
        ok: false,
        provider: 'runway',
        status: 500,
        message: 'The image failed to generate.',
        details: JSON.stringify(error.taskDetails, null, 2),
      }
    }

    const formatted = formatErrorForResponse(error)
    return {
      ok: false,
      provider: 'runway',
      status: formatted.status,
      message: sanitizeErrorMessage(formatted.message, 'Unable to reach Runway right now.'),
      details: formatted.details,
    }
  }
}
