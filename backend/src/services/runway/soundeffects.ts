import type { SoundEffectCreateParams } from '@runwayml/sdk/resources/sound-effect'
import type { GenerateResponse } from '../../types/generation'
import { createRunwayClient } from './client'
import { summarizeRunwayTaskOutput } from './task'

export type GenerateSoundEffectInput = {
  /** Must be `eleven_text_to_sound_v2` when provided. */
  model?: 'eleven_text_to_sound_v2'
  promptText: string
  /** Seconds, 0.5–30 inclusive; omit for Runway to infer from the prompt. */
  duration?: number
  /** Default false if omitted. */
  loop?: boolean
}

/** Alias used by the runway barrel export; same shape as {@link GenerateSoundEffectInput}. */
export type RunwayAudioInput = GenerateSoundEffectInput

function validate(input: GenerateSoundEffectInput): SoundEffectCreateParams {
  if (input.model && input.model !== 'eleven_text_to_sound_v2') {
    throw new Error('model must be exactly "eleven_text_to_sound_v2".')
  }

  const promptText = (input.promptText ?? '').trim()
  if (!promptText || promptText.length > 3000) {
    throw new Error('promptText must be a non-empty string with 1 to 3000 characters.')
  }

  if (input.duration !== undefined) {
    if (typeof input.duration !== 'number' || Number.isNaN(input.duration)) {
      throw new Error('duration must be a number between 0.5 and 30 seconds.')
    }
    if (input.duration < 0.5 || input.duration > 30) {
      throw new Error('duration must be between 0.5 and 30 seconds.')
    }
  }

  const params: SoundEffectCreateParams = {
    model: 'eleven_text_to_sound_v2',
    promptText,
  }

  if (input.duration !== undefined) {
    params.duration = input.duration
  }
  if (typeof input.loop === 'boolean') {
    params.loop = input.loop
  }

  return params
}

/**
 * `POST /v1/sound_effect` — text-to sound effects (`eleven_text_to_sound_v2`).
 * Uses {@link createRunwayClient}, which sets `X-Runway-Version: 2024-11-06`.
 */
export async function generateSoundEffect(input: GenerateSoundEffectInput): Promise<GenerateResponse> {
  try {
    const createParams = validate(input)
    const client = createRunwayClient()
    const task = await client.soundEffect.create(createParams).waitForTaskOutput()
    const { outputUrl, details } = summarizeRunwayTaskOutput(task)

    return {
      ok: true,
      provider: 'runway',
      status: 200,
      message: 'Runway sound effect generation succeeded.',
      details: details || undefined,
      outputUrl: outputUrl || undefined,
      model: 'eleven_text_to_sound_v2',
      taskId: (task as any)?.id,
      taskStatus: (task as any)?.status,
    }
  } catch (error) {
    return {
      ok: false,
      provider: 'runway',
      status: 500,
      message: error instanceof Error ? error.message : 'Unknown error.',
      model: 'eleven_text_to_sound_v2',
    }
  }
}

/** Back-compat name for {@link generateSoundEffect}. */
export async function generateAudioWithRunway(input: RunwayAudioInput): Promise<GenerateResponse> {
  return generateSoundEffect(input)
}
