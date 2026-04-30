import { TextToVideoCreateParams } from '@runwayml/sdk/resources/text-to-video'
import { GenerateResponse } from '../../types/generation'
import { createRunwayClient } from './client'
import { summarizeRunwayTaskOutput } from './task'
import { textToVideoWithGen45 } from './texttovideo'

export type RunwayVideoInput = {
  promptText: string
  durationSeconds: number
  promptMediaUrl?: string
  model?: string
}

function resolveOutputUrl(response: GenerateResponse): string {
  const direct = (response.outputUrl || '').trim()
  if (direct) return direct
  const fromDetails = (response.details || '')
    .split('\n')
    .map((line) => line.trim())
    .find(
      (line) =>
        line.startsWith('http://') ||
        line.startsWith('https://') ||
        line.startsWith('runway://'),
    )
  return fromDetails || ''
}

export async function generateVideoWithRunway(input: RunwayVideoInput): Promise<string> {
  const promptText = (input.promptText || '').trim()
  if (!promptText) {
    throw new Error('Prompt is required for video generation.')
  }

  const duration = Math.max(2, Math.min(10, Math.round(input.durationSeconds || 5)))
  const ratio: '1280:720' | '720:1280' = '1280:720'

  if (input.promptMediaUrl) {
    const response = await imageToVideoWithGen45(
      promptText,
      [{ uri: input.promptMediaUrl }],
      ratio,
      duration,
    )
    if (!response.ok) {
      throw new Error(response.message || 'Runway image-to-video generation failed.')
    }
    const outputUrl = resolveOutputUrl(response)
    if (!outputUrl) {
      throw new Error('Runway image-to-video completed without output URL.')
    }
    return outputUrl
  }

  const response = await textToVideoWithGen45({
    promptText,
    ratio,
    duration: duration as 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
  })
  if (!response.ok) {
    throw new Error(response.message || 'Runway text-to-video generation failed.')
  }
  const outputUrl = resolveOutputUrl(response)
  if (!outputUrl) {
    throw new Error('Runway text-to-video completed without output URL.')
  }
  return outputUrl
}

export async function imageToVideoWithGen45(
  prompt: string,
  referenceImages: Array<{ uri: string; tag?: string }>,
  ratio: TextToVideoCreateParams['ratio'],
  duration: number,
  seed?: number,
  contentModeration?: { publicFigureThreshold?: 'auto' | 'low' }
): Promise<GenerateResponse> {
  try {
    // Validate promptText
    if (
      typeof prompt !== 'string' ||
      prompt.length < 1 ||
      prompt.length > 1000
    ) {
      throw new Error('promptText must be a non-empty string up to 1000 characters.');
    }

    // Validate referenceImages (must be array with exactly 1 item with a valid uri)
    if (
      !Array.isArray(referenceImages) ||
      referenceImages.length !== 1 ||
      !referenceImages[0] ||
      typeof referenceImages[0].uri !== 'string'
    ) {
      throw new Error('referenceImages must be an array with exactly 1 item containing a uri field.');
    }

    // Validate referenceImages[0].uri (Accepts https, runway, or data uri, with proper length)
    const uri = referenceImages[0].uri;
    if (
      !(
        (
          // HTTPS
          (uri.startsWith('https://') && uri.length >= 13 && uri.length <= 2048) ||
          // runway://
          (uri.startsWith('runway://') && uri.length >= 13 && uri.length <= 5000) ||
          // data:image/
          (uri.startsWith('data:image/') && uri.length >= 13 && uri.length <= 5242880)
        )
      )
    ) {
      throw new Error(
        'referenceImages[0].uri must be a valid HTTPS URL (13-2048 chars), runway URI (13-5000 chars), or data:image URI (13-5242880 chars).'
      );
    }

    // Validate ratio
    const allowedRatios = [
      "1280:720", "720:1280", "1104:832", "960:960", "832:1104", "1584:672"
    ];
    if (!allowedRatios.includes(ratio as string)) {
      throw new Error(`ratio must be one of: ${allowedRatios.join(', ')}.`);
    }

    // Validate duration (must be 2..10, integer)
    if (
      typeof duration !== 'number' ||
      !Number.isInteger(duration) ||
      duration < 2 ||
      duration > 10
    ) {
      throw new Error('duration must be an integer between 2 and 10.');
    }

    // Validate seed, if present
    if (
      typeof seed === 'number' &&
      (!Number.isInteger(seed) || seed < 0 || seed > 4294967295)
    ) {
      throw new Error('seed must be an integer between 0 and 4294967295.');
    }

    // Validate contentModeration.publicFigureThreshold if present
    if (
      contentModeration &&
      contentModeration.publicFigureThreshold !== undefined &&
      contentModeration.publicFigureThreshold !== "auto" &&
      contentModeration.publicFigureThreshold !== "low"
    ) {
      throw new Error('contentModeration.publicFigureThreshold must be "auto" or "low".');
    }

    // Build params
    const createParams: any = {
      model: 'gen4.5',
      promptText: prompt,
      promptImage: [
        {
          uri,
          position: 'first',
        }
      ],
      ratio,
      duration,
    };

    if (typeof seed === 'number') {
      createParams.seed = seed;
    }
    if (contentModeration) {
      createParams.contentModeration = contentModeration;
    }

    const client = createRunwayClient();
    const task = await client.imageToVideo.create(createParams).waitForTaskOutput();
    const { outputUrl, details } = summarizeRunwayTaskOutput(task)

    return {
      ok: true,
      provider: 'runway',
      status: 200,
      message: 'Runway video (gen4.5) generation succeeded.',
      details: details || undefined,
      outputUrl: outputUrl || undefined,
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
    const task = await client.imageToVideo.create(createParams).waitForTaskOutput();
    const { outputUrl, details } = summarizeRunwayTaskOutput(task)

    return {
      ok: true,
      provider: 'runway',
      status: 200,
      message: 'Runway video (gen4_turbo) generation succeeded.',
      details: details || undefined,
      outputUrl: outputUrl || undefined,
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


export async function imageToVideoWithVeo3(
  prompt: string,
  referenceImages: Array<{ uri: string }>,
  ratio: "1280:720" | "720:1280" | "1080:1920" | "1920:1080",
): Promise<GenerateResponse> {
  try {
    // Validate prompt
    if (typeof prompt !== 'string' || prompt.length < 1 || prompt.length > 1000) {
      throw new Error('Prompt must be a non-empty string up to 1000 characters.');
    }
    // Validate referenceImages
    if (!Array.isArray(referenceImages) || referenceImages.length < 1) {
      throw new Error('referenceImages must be a non-empty array.');
    }
    if (!referenceImages[0]?.uri || typeof referenceImages[0].uri !== 'string') {
      throw new Error('First reference image must have a valid uri property.');
    }

    // veo3 spec: duration must be exactly 8 seconds
    const duration = 8;

    // Build createParams for veo3 model
    const createParams: any = {
      model: 'veo3',
      promptText: prompt,
      promptImage: [
        {
          uri: referenceImages[0].uri,
          position: 'first'
        }
      ],
      ratio,
      duration
    };

    const client = createRunwayClient();
    const task = await client.imageToVideo.create(createParams).waitForTaskOutput();
    const { outputUrl, details } = summarizeRunwayTaskOutput(task)

    return {
      ok: true,
      provider: 'runway',
      status: 200,
      message: 'Runway video (veo3) generation succeeded.',
      details: details || undefined,
      outputUrl: outputUrl || undefined,
      model: 'veo3',
      taskId: (task as any)?.id,
      taskStatus: (task as any)?.status,
    };

  } catch (error) {
    return {
      ok: false,
      provider: 'runway',
      status: 500,
      message: error instanceof Error ? error.message : 'Unknown error.',
      model: 'veo3',
    };
  }
}

export async function imageToVideoWithVeo3_1Fast(
  prompt: string,
  referenceImages: Array<{ uri: string; tag?: string }>,
  ratio: "1280:720" | "720:1280" | "1080:1920" | "1920:1080",
  duration: 4 | 6 | 8 = 8,
  audio: boolean = true
): Promise<GenerateResponse> {
  try {
    // Prompt validation
    if (typeof prompt !== 'string' || prompt.length < 1 || prompt.length > 1000) {
      throw new Error('Prompt must be a non-empty string up to 1000 characters.');
    }

    // Reference images validation: at least 1, at most 2
    if (
      !Array.isArray(referenceImages) ||
      referenceImages.length < 1 ||
      referenceImages.length > 2
    ) {
      throw new Error('referenceImages must be an array with 1 or 2 items.');
    }
    if (
      !referenceImages[0]?.uri ||
      typeof referenceImages[0].uri !== 'string' ||
      referenceImages[0].uri.length < 13
    ) {
      throw new Error('First reference image must have a valid uri property.');
    }
    // If a second image is present, validate its uri too
    if (
      referenceImages[1] &&
      (
        typeof referenceImages[1].uri !== 'string' ||
        referenceImages[1].uri.length < 13
      )
    ) {
      throw new Error('Second reference image must have a valid uri property.');
    }

    // Validate duration
    if (![4, 6, 8].includes(duration)) {
      throw new Error('Duration must be one of: 4, 6, 8 seconds.');
    }

    // Build promptImage array, with "first" and optional "last" positions
    const promptImagesArray = [
      {
        uri: referenceImages[0].uri,
        position: 'first',
      }
    ];
    if (referenceImages.length > 1) {
      promptImagesArray.push({
        uri: referenceImages[1].uri,
        position: 'last',
      });
    }

    const createParams: any = {
      model: 'veo3.1_fast',
      promptText: prompt,
      promptImage: promptImagesArray,
      ratio,
      duration,
      audio,
    };

    const client = createRunwayClient();
    const task = await client.imageToVideo.create(createParams).waitForTaskOutput();
    const { outputUrl, details } = summarizeRunwayTaskOutput(task)

    return {
      ok: true,
      provider: 'runway',
      status: 200,
      message: 'Runway video (veo3.1_fast) generation succeeded.',
      details: details || undefined,
      outputUrl: outputUrl || undefined,
      model: 'veo3.1_fast',
      taskId: (task as any)?.id,
      taskStatus: (task as any)?.status,
    };
  } catch (error) {
    return {
      ok: false,
      provider: 'runway',
      status: 500,
      message: error instanceof Error ? error.message : 'Unknown error.',
      model: 'veo3.1_fast',
    };
  }
}