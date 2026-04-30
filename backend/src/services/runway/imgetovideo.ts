import { TextToVideoCreateParams } from '@runwayml/sdk/resources/text-to-video'
import { env } from '../../config/env'
import { GenerateResponse } from '../../types/generation'
import { createRunwayClient } from './client'
import { detectRemoteMediaKind } from './mediaType'
import { normalizeRunwayVideoModel, type RunwayVideoModel } from './models'
import { waitForRunwayTaskOutput } from './task'

export type RunwayVideoInput = {
  promptText: string
  durationSeconds: number
  promptMediaUrl?: string
  model?: string
}

function clampDuration(seconds: number): number {
  return Math.max(5, Math.min(10, Math.round(seconds || 5)))
}

export async function TextOrImageToVideoWithGen45(
  prompt: string,
  referenceImages: Array<{ uri: string; tag?: string }>,
  ratio: TextToVideoCreateParams['ratio'],
  duration: number,
  seed?: number,
  contentModeration?: { publicFigureThreshold?: 'auto' | 'low' }
): Promise<GenerateResponse> {
  try {
    // Validate prompt
    if (typeof prompt !== 'string' || prompt.length < 1 || prompt.length > 1000) {
      throw new Error('Prompt must be a non-empty string up to 1000 characters.');
    }
    // Validate referenceImages array shape
    if (!Array.isArray(referenceImages) || referenceImages.length !== 1 || !referenceImages[0]?.uri) {
      throw new Error('referenceImages must be an array with exactly 1 item containing a "uri" field.');
    }
    // Validate duration
    const clampedDuration = Math.max(2, Math.min(10, Math.round(duration || 5)));

    // Required: promptText, promptImage, ratio, duration
    const createParams: any = {
      model: 'gen4.5',
      promptText: prompt,
      // As per model docs, accepts string (uri) or PromptImages[] object. We'll use object style for maximum info.
      promptImage: [
        {
          uri: referenceImages[0].uri,
          position: 'first',
        }
      ],
      ratio,
      duration: clampedDuration,
    };

    if (typeof seed === 'number') {
      createParams.seed = seed;
    }
    if (contentModeration) {
      createParams.contentModeration = contentModeration;
    }

    const client = createRunwayClient();
    const task = await client.textToVideo.create(createParams).waitForTaskOutput();
    const output = Array.isArray(task?.output) ? task.output : [];

    return {
      ok: true,
      provider: 'runway',
      status: 200,
      message: 'Runway video (gen4.5) generation succeeded.',
      details: output.length > 0 ? output.join('\n') : '',
      model: 'gen4.5',
      taskId: (task as any)?.id,
      taskStatus: (task as any)?.status,
    };
  } catch (error) {
    return {
      ok: false,
      provider: 'runway',
      status: 500,
      message: error instanceof Error ? error.message : 'Unknown error.',
      model: 'gen4.5',
    };
  }
}

/**
 * Generate a video using Runway's gen4_turbo model.
 * @param prompt {string} - Required. A non-empty string up to 1000 characters describing the intended scene.
 * @param referenceImages {Array<{ uri: string; tag?: string }>} - Required. Must be an array with exactly one item with a valid URI.
 * @param ratio {string} - Required. The output resolution ratio. Accepted: "1280:720", "720:1280", "1104:832", "832:1104", "960:960", "1584:672"
 * @param duration {number} - Optional. Number of seconds (2-10) for the output video.
 * @param seed {number} - Optional. Integer seed for reproducibility.
 * @param contentModeration {object} - Optional. Content moderation options.
 * @returns {Promise<GenerateResponse>}
 */
export async function imageToVideoWithGen4Turbo(
  prompt: string,
  referenceImages: Array<{ uri: string; tag?: string }>,
  ratio: TextToVideoCreateParams['ratio'],
  duration?: number,
  seed?: number,
  contentModeration?: { publicFigureThreshold?: 'auto' | 'low' }
): Promise<GenerateResponse> {
  try {
    // Validate prompt
    if (typeof prompt !== 'string' || prompt.length < 1 || prompt.length > 1000) {
      throw new Error('Prompt must be a non-empty string up to 1000 characters.');
    }

    // Validate referenceImages
    if (
      !Array.isArray(referenceImages) ||
      referenceImages.length !== 1 ||
      !referenceImages[0] ||
      typeof referenceImages[0].uri !== 'string' ||
      referenceImages[0].uri.length < 13
    ) {
      throw new Error('referenceImages must be an array with exactly one item containing a valid uri.');
    }

    // Validate ratio
    const allowedRatios = [
      "1280:720",
      "720:1280",
      "1104:832",
      "832:1104",
      "960:960",
      "1584:672"
    ];
    if (!allowedRatios.includes(ratio as string)) {
      throw new Error(`ratio must be one of: ${allowedRatios.join(', ')}`);
    }

    // Validate and clamp duration
    const clampedDuration = Math.max(2, Math.min(10, Math.round(duration || 5)));

    // Build createParams for the gen4_turbo model
    const createParams: any = {
      model: 'gen4_turbo',
      promptText: prompt,
      promptImage: [
        {
          uri: referenceImages[0].uri,
          position: 'first'
        }
      ],
      ratio,
      duration: clampedDuration
    };

    if (typeof seed === 'number') {
      createParams.seed = seed;
    }
    if (contentModeration) {
      createParams.contentModeration = contentModeration;
    }

    const client = createRunwayClient();
    const task = await client.textToVideo.create(createParams).waitForTaskOutput();
    const output = Array.isArray(task?.output) ? task.output : [];

    return {
      ok: true,
      provider: 'runway',
      status: 200,
      message: 'Runway video (gen4_turbo) generation succeeded.',
      details: output.length > 0 ? output.join('\n') : '',
      model: 'gen4_turbo',
      taskId: (task as any)?.id,
      taskStatus: (task as any)?.status,
    };
  } catch (error) {
    return {
      ok: false,
      provider: 'runway',
      status: 500,
      message: error instanceof Error ? error.message : 'Unknown error.',
      model: 'gen4_turbo',
    };
  }
}


