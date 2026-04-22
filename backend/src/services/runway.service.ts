import RunwayML, { TaskFailedError } from '@runwayml/sdk'
import { env } from '../config/env'
import type { GenerateResponse } from '../types/generation'
import { sanitizeErrorMessage } from '../utils/sanitize'

/**
 * Helper function to format Runway errors for consistent response
 */
function formatErrorForResponse(error: any): { status: number; message: string; details?: string } {
  if (error && typeof error === 'object' && typeof error.status === 'number') {
    const issues = Array.isArray(error?.error?.issues) ? error.error.issues : []
    const issueText = issues
      .map((i: any) => {
        const path = Array.isArray(i?.path) ? i.path.join('') : 'request'
        return `${path}: ${i?.message || 'Validation failed.'}`
      })
      .join('\n')
    return {
      status: error.status,
      message: error?.error?.error || error.message || 'Runway API error.',
      details: issueText || undefined,
    }
  }
  return {
    status: 500,
    message: error instanceof Error ? error.message : 'Unknown error.',
    details: undefined,
  }
}

/**
 * Generate image using RunwayML text-to-image API.
 * Returns a GenerateResponse object.
 */
export async function generateWithRunway(
  apiKey: string,
  prompt: string,
  referenceImages: Array<{ uri: string; tag?: string }>,
): Promise<GenerateResponse> {
  try {
    const client = new RunwayML({ apiKey });

    type CreateParams = Parameters<typeof client.textToImage.create>[0];
    type FailedOrCancelledTask = ConstructorParameters<typeof TaskFailedError>[0];
    const runwayModel = "gemini_2.5_flash" as const;

    const createParams: CreateParams = {
      model: runwayModel,
      promptText: prompt,
      // Gemini model accepts a fixed set of ratios from SDK types.
      ratio: '1536:672',
    };

    if (referenceImages.length > 0) {
      createParams.referenceImages = referenceImages;
    }

    const createPromise = client.textToImage.create(createParams);

    // Handle the case where waitForTaskOutput is not available
    if (typeof (createPromise as any).waitForTaskOutput !== 'function') {
      const taskCreated = await createPromise;
      let taskResult = taskCreated;

      for (let i = 0; i < 30; i++) {
        await new Promise((resolve) => setTimeout(resolve, 5000));
        // Type may not have .status, .output, but follow desired structure for now
        taskResult = await client.tasks.retrieve((taskCreated as any).id);
        if (['SUCCEEDED', 'FAILED', 'CANCELLED'].includes((taskResult as any).status)) break;
      }

      if ((taskResult as any).status === 'SUCCEEDED') {
        const output = Array.isArray((taskResult as any).output) ? (taskResult as any).output : [];
        return {
          ok: true,
          provider: 'runway',
          status: 200,
          message: 'Runway generation succeeded.',
          details: output.length > 0 ? output.join('\n') : '',
          model: runwayModel,
          taskId: (taskResult as any).id,
          taskStatus: (taskResult as any).status,
        };
      }

      if (
        (taskResult as any).status === 'FAILED' ||
        (taskResult as any).status === 'CANCELLED'
      ) {
        throw new TaskFailedError(taskResult as FailedOrCancelledTask);
      }

      return {
        ok: false,
        provider: 'runway',
        status: 202,
        message: `Runway task still ${(taskResult as any).status} after polling.`,
        model: runwayModel,
        taskId: (taskResult as any).id,
        taskStatus: (taskResult as any).status,
      };
    }

    // Fast path (waitForTaskOutput is present)
    const task: any = await (createPromise as any).waitForTaskOutput();
    const output = Array.isArray(task?.output) ? task.output : [];
    return {
      ok: true,
      provider: 'runway',
      status: 200,
      message: 'Runway generation succeeded.',
      details: output.length > 0 ? output.join('\n') : '',
      model: runwayModel,
      taskId: task?.id,
      taskStatus: task?.status,
    };
  } catch (error) {
    if (error instanceof TaskFailedError) {
      return {
        ok: false,
        provider: 'runway',
        status: 500,
        message: 'The image failed to generate.',
        details: JSON.stringify(error.taskDetails, null, 2),
      };
    }
    const formatted = formatErrorForResponse(error);
    return {
      ok: false,
      provider: 'runway',
      status: formatted.status,
      message: sanitizeErrorMessage(formatted.message, 'Unable to reach Runway right now.'),
      details: formatted.details,
    };
  }
}

type RunwayVideoInput = {
  promptText: string
  durationSeconds: number
  promptImage?: string
}

export async function generateVideoWithRunway(input: RunwayVideoInput): Promise<string> {
  if (!env.runwayApiKey) {
    throw new Error('RUNWAY_API_KEY is not configured on the server.')
  }

  const client = new RunwayML({ apiKey: env.runwayApiKey })
  const createPayload: Record<string, unknown> = {
    model: env.runwayVideoModel,
    promptText: input.promptText,
    ratio: '1280:720',
    duration: Math.max(5, Math.min(10, Math.round(input.durationSeconds))),
  }
  if (input.promptImage) {
    createPayload.promptImage = input.promptImage
  }

  const createResponse = (client as any).imageToVideo.create(createPayload)

  if (typeof (createResponse as any).waitForTaskOutput === 'function') {
    const task = await (createResponse as any).waitForTaskOutput()
    const output = Array.isArray(task?.output) ? task.output : []
    const url = typeof output[0] === 'string' ? output[0] : ''
    if (!url) throw new Error('Runway task completed without output URL.')
    return url
  }

  const createdTask = await createResponse
  const taskId = (createdTask as any)?.id
  if (!taskId) {
    throw new Error('Runway did not return task ID.')
  }

  for (let i = 0; i < 60; i += 1) {
    await new Promise((resolve) => setTimeout(resolve, 5000))
    const task = await client.tasks.retrieve(taskId)
    const status = (task as any)?.status
    if (status === 'SUCCEEDED') {
      const output = Array.isArray((task as any)?.output) ? (task as any).output : []
      const url = typeof output[0] === 'string' ? output[0] : ''
      if (!url) throw new Error('Runway task succeeded without output URL.')
      return url
    }
    if (status === 'FAILED' || status === 'CANCELLED') {
      throw new TaskFailedError(task as any)
    }
  }

  throw new Error('Runway task timed out while waiting for output.')
}
