import RunwayML, { TaskFailedError } from '@runwayml/sdk'
import { env } from '../config/env'
import type { GenerateResponse } from '../types/generation'
import { sanitizeErrorMessage } from '../utils/sanitize'

function formatRunwayError(error: unknown): { status: number; message: string; details?: string } {
  if (
    error &&
    typeof error === 'object' &&
    'status' in error &&
    typeof (error as { status: unknown }).status === 'number'
  ) {
    const typedError = error as {
      status: number
      message?: string
      error?: { error?: string; issues?: Array<{ path?: unknown[]; message?: string }> }
    }
    const issues = Array.isArray(typedError.error?.issues) ? typedError.error.issues : []
    const details = issues
      .map((issue) => {
        const path = Array.isArray(issue.path) ? issue.path.join('') : 'request'
        return `${path}: ${issue.message || 'Validation failed.'}`
      })
      .join('\n')

    return {
      status: typedError.status,
      message: typedError.error?.error || typedError.message || 'Runway API error.',
      details: details || undefined,
    }
  }

  return {
    status: 500,
    message: error instanceof Error ? error.message : 'Unknown error.',
  }
}

export async function generateWithRunway(
  apiKey: string,
  prompt: string,
  referenceImages: Array<{ uri: string; tag?: string }>,
): Promise<GenerateResponse> {
  try {
    const client = new RunwayML({ apiKey })
    const params: {
      model: string
      promptText: string
      ratio: string
      referenceImages?: Array<{ uri: string; tag?: string }>
    } = {
      model: env.runwayModel,
      promptText: prompt,
      ratio: '1920:1080',
    }

    if (referenceImages.length > 0) {
      params.referenceImages = referenceImages
    }

    const createPromise = client.textToImage.create(params)

    if (typeof createPromise.waitForTaskOutput !== 'function') {
      const taskCreated = await createPromise
      let taskResult = taskCreated

      for (let index = 0; index < 30; index += 1) {
        await new Promise((resolve) => setTimeout(resolve, 5000))
        taskResult = await client.tasks.retrieve(taskCreated.id)
        if (['SUCCEEDED', 'FAILED', 'CANCELLED'].includes(taskResult.status)) break
      }

      if (taskResult.status === 'SUCCEEDED') {
        const output = Array.isArray(taskResult.output) ? taskResult.output : []
        return {
          ok: true,
          provider: 'runway',
          status: 200,
          message: 'Runway generation succeeded.',
          details: output.length > 0 ? output.join('\n') : '',
          model: env.runwayModel,
          taskId: taskResult.id,
          taskStatus: taskResult.status,
        }
      }

      if (taskResult.status === 'FAILED' || taskResult.status === 'CANCELLED') {
        throw new TaskFailedError(taskResult)
      }

      return {
        ok: false,
        provider: 'runway',
        status: 202,
        message: `Runway task still ${taskResult.status} after polling.`,
        model: env.runwayModel,
        taskId: taskResult.id,
        taskStatus: taskResult.status,
      }
    }

    const task = await createPromise.waitForTaskOutput()
    const output = Array.isArray(task?.output) ? task.output : []

    return {
      ok: true,
      provider: 'runway',
      status: 200,
      message: 'Runway generation succeeded.',
      details: output.length > 0 ? output.join('\n') : '',
      model: env.runwayModel,
      taskId: task?.id,
      taskStatus: task?.status,
    }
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

    const formatted = formatRunwayError(error)
    return {
      ok: false,
      provider: 'runway',
      status: formatted.status,
      message: sanitizeErrorMessage(formatted.message, 'Unable to reach Runway right now.'),
      details: formatted.details,
    }
  }
}
