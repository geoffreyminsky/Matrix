import type { VoiceDubbingCreateParams } from '@runwayml/sdk/resources/voice-dubbing'
import type { GenerateResponse } from '../../types/generation'
import { createRunwayClient } from './client'
import { summarizeRunwayTaskOutput } from './task'
import { isValidSpeechToSpeechAudioUri } from './speechtospeech'

export type VoiceDubbingTargetLang = VoiceDubbingCreateParams['targetLang']

export const RUNWAY_VOICE_DUBBING_TARGET_LANGS = [
  'en',
  'hi',
  'pt',
  'zh',
  'es',
  'fr',
  'de',
  'ja',
  'ar',
  'ru',
  'ko',
  'id',
  'it',
  'nl',
  'tr',
  'pl',
  'sv',
  'fil',
  'ms',
  'ro',
  'uk',
  'el',
  'cs',
  'da',
  'fi',
  'bg',
  'hr',
  'sk',
  'ta',
] as const satisfies readonly VoiceDubbingTargetLang[]

export type VoiceDubbingInput = {
  model?: 'eleven_voice_dubbing'
  audioUri: string
  targetLang: VoiceDubbingTargetLang
  disableVoiceCloning?: boolean
  dropBackgroundAudio?: boolean
  /** Positive integer up to `Number.MAX_SAFE_INTEGER`; omit for automatic detection. */
  numSpeakers?: number
}

/** Same rules as other Runway audio inputs (HTTPS, `runway://`, `data:audio/`). */
export function isValidVoiceDubbingAudioUri(uri: string): boolean {
  return isValidSpeechToSpeechAudioUri(uri)
}

export function isValidVoiceDubbingTargetLang(code: string): code is VoiceDubbingTargetLang {
  return (RUNWAY_VOICE_DUBBING_TARGET_LANGS as readonly string[]).includes(code)
}

function validateNumSpeakers(n: number): void {
  if (!Number.isInteger(n) || n <= 0 || n > Number.MAX_SAFE_INTEGER) {
    throw new Error(
      'numSpeakers must be a positive integer up to Number.MAX_SAFE_INTEGER, or omit for automatic detection.',
    )
  }
}

function validate(input: VoiceDubbingInput): VoiceDubbingCreateParams {
  if (input.model && input.model !== 'eleven_voice_dubbing') {
    throw new Error('model must be exactly "eleven_voice_dubbing".')
  }

  if (!isValidVoiceDubbingAudioUri(input.audioUri || '')) {
    throw new Error(
      'audioUri must be a valid HTTPS URL, runway URI, or data:audio URI within supported length limits.',
    )
  }

  if (!isValidVoiceDubbingTargetLang(input.targetLang)) {
    throw new Error(`targetLang must be one of: ${RUNWAY_VOICE_DUBBING_TARGET_LANGS.join(', ')}`)
  }

  if (typeof input.numSpeakers === 'number') {
    validateNumSpeakers(input.numSpeakers)
  }

  const params: VoiceDubbingCreateParams = {
    model: 'eleven_voice_dubbing',
    audioUri: input.audioUri,
    targetLang: input.targetLang,
  }

  if (typeof input.disableVoiceCloning === 'boolean') {
    params.disableVoiceCloning = input.disableVoiceCloning
  }
  if (typeof input.dropBackgroundAudio === 'boolean') {
    params.dropBackgroundAudio = input.dropBackgroundAudio
  }
  if (typeof input.numSpeakers === 'number') {
    params.numSpeakers = input.numSpeakers
  }

  return params
}

/**
 * `POST /v1/voice_dubbing` — dub audio to a target language (`eleven_voice_dubbing`).
 * Uses {@link createRunwayClient}, which sets `X-Runway-Version: 2024-11-06`.
 */
export async function voiceDubbing(input: VoiceDubbingInput): Promise<GenerateResponse> {
  try {
    const createParams = validate(input)
    const client = createRunwayClient()
    const task = await client.voiceDubbing.create(createParams).waitForTaskOutput()
    const { outputUrl, details } = summarizeRunwayTaskOutput(task)

    return {
      ok: true,
      provider: 'runway',
      status: 200,
      message: 'Runway voice dubbing succeeded.',
      details: details || undefined,
      outputUrl: outputUrl || undefined,
      model: 'eleven_voice_dubbing',
      taskId: (task as any)?.id,
      taskStatus: (task as any)?.status,
    }
  } catch (error) {
    return {
      ok: false,
      provider: 'runway',
      status: 500,
      message: error instanceof Error ? error.message : 'Unknown error.',
      model: 'eleven_voice_dubbing',
    }
  }
}
