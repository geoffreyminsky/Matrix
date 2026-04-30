import type { VoiceIsolationCreateParams } from '@runwayml/sdk/resources/voice-isolation'
import type { GenerateResponse } from '../../types/generation'
import { createRunwayClient } from './client'
import { summarizeRunwayTaskOutput } from './task'
import { isValidSpeechToSpeechAudioUri } from './speechtospeech'

/** Runway requires source audio duration in this range (seconds); cannot be checked from `audioUri` alone. */
export const VOICE_ISOLATION_AUDIO_DURATION_BOUNDS = {
  /** Exclusive lower bound (seconds). */
  minExclusive: 4.6,
  /** Exclusive upper bound (seconds). */
  maxExclusive: 3600,
} as const

export type VoiceIsolationInput = {
  model?: 'eleven_voice_isolation'
  audioUri: string
}

/** Same rules as other Runway audio inputs (HTTPS, `runway://`, `data:audio/`). */
export function isValidVoiceIsolationAudioUri(uri: string): boolean {
  return isValidSpeechToSpeechAudioUri(uri)
}

function validate(input: VoiceIsolationInput): VoiceIsolationCreateParams {
  if (input.model && input.model !== 'eleven_voice_isolation') {
    throw new Error('model must be exactly "eleven_voice_isolation".')
  }

  if (!isValidVoiceIsolationAudioUri(input.audioUri || '')) {
    throw new Error(
      'audioUri must be a valid HTTPS URL, runway URI, or data:audio URI within supported length limits.',
    )
  }

  return {
    model: 'eleven_voice_isolation',
    audioUri: input.audioUri,
  }
}

/**
 * `POST /v1/voice_isolation` — isolate voice from background (`eleven_voice_isolation`).
 * Uses {@link createRunwayClient}, which sets `X-Runway-Version: 2024-11-06`.
 *
 * Runway requires the **input audio duration** to be **greater than {@link VOICE_ISOLATION_AUDIO_DURATION_BOUNDS.minExclusive}s**
 * and **less than {@link VOICE_ISOLATION_AUDIO_DURATION_BOUNDS.maxExclusive}s**; that is not validated here from the URI.
 */
export async function voiceIsolation(input: VoiceIsolationInput): Promise<GenerateResponse> {
  try {
    const createParams = validate(input)
    const client = createRunwayClient()
    const task = await client.voiceIsolation.create(createParams).waitForTaskOutput()
    const { outputUrl, details } = summarizeRunwayTaskOutput(task)

    return {
      ok: true,
      provider: 'runway',
      status: 200,
      message: 'Runway voice isolation succeeded.',
      details: details || undefined,
      outputUrl: outputUrl || undefined,
      model: 'eleven_voice_isolation',
      taskId: (task as any)?.id,
      taskStatus: (task as any)?.status,
    }
  } catch (error) {
    return {
      ok: false,
      provider: 'runway',
      status: 500,
      message: error instanceof Error ? error.message : 'Unknown error.',
      model: 'eleven_voice_isolation',
    }
  }
}
