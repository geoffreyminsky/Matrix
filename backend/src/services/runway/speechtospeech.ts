import type { SpeechToSpeechCreateParams } from '@runwayml/sdk/resources/speech-to-speech'
import type { GenerateResponse } from '../../types/generation'
import { createRunwayClient } from './client'
import { summarizeRunwayTaskOutput } from './task'

export type RunwayStsPresetVoiceId = SpeechToSpeechCreateParams.Voice['presetId']

export const RUNWAY_STS_PRESET_VOICE_IDS = [
  'Maya',
  'Arjun',
  'Serene',
  'Bernard',
  'Billy',
  'Mark',
  'Clint',
  'Mabel',
  'Chad',
  'Leslie',
  'Eleanor',
  'Elias',
  'Elliot',
  'Grungle',
  'Brodie',
  'Sandra',
  'Kirk',
  'Kylie',
  'Lara',
  'Lisa',
  'Malachi',
  'Marlene',
  'Martin',
  'Miriam',
  'Monster',
  'Paula',
  'Pip',
  'Rusty',
  'Ragnar',
  'Xylar',
  'Maggie',
  'Jack',
  'Katie',
  'Noah',
  'James',
  'Rina',
  'Ella',
  'Mariah',
  'Frank',
  'Claudia',
  'Niki',
  'Vincent',
  'Kendrick',
  'Myrna',
  'Tom',
  'Wanda',
  'Benjamin',
  'Kiana',
  'Rachel',
] as const satisfies readonly RunwayStsPresetVoiceId[]

export type SpeechToSpeechMediaInput =
  | SpeechToSpeechCreateParams.Audio
  | SpeechToSpeechCreateParams.Video

export type SpeechToSpeechInput = {
  model?: 'eleven_multilingual_sts_v2'
  media: SpeechToSpeechMediaInput
  voice: SpeechToSpeechCreateParams.Voice
  removeBackgroundNoise?: boolean
}

function isHttpsUri(value: string): boolean {
  return /^https:\/\/.{5,}$/.test(value)
}

function isRunwayUri(value: string): boolean {
  return /^runway:\/\/.{4,}$/.test(value)
}

function isDataVideoUri(value: string): boolean {
  return /^data:video\/.{1,}$/i.test(value)
}

function isDataAudioUri(value: string): boolean {
  return /^data:audio\/.{1,}$/i.test(value)
}

/** STS audio input URI (`https`, `runway://`, `data:audio/`). */
export function isValidSpeechToSpeechAudioUri(uri: string): boolean {
  if (typeof uri !== 'string' || uri.length < 13) return false
  if (isHttpsUri(uri) && uri.length <= 2048) return true
  if (isRunwayUri(uri) && uri.length <= 5000) return true
  if (isDataAudioUri(uri) && uri.length <= 16777216) return true
  return false
}

/** STS video input URI (`https`, `runway://`, `data:video/`). */
export function isValidSpeechToSpeechVideoUri(uri: string): boolean {
  if (typeof uri !== 'string' || uri.length < 13) return false
  if (isHttpsUri(uri) && uri.length <= 2048) return true
  if (isRunwayUri(uri) && uri.length <= 5000) return true
  if (isDataVideoUri(uri) && uri.length <= 16777216) return true
  return false
}

export function isValidStsPresetVoiceId(id: string): id is RunwayStsPresetVoiceId {
  return (RUNWAY_STS_PRESET_VOICE_IDS as readonly string[]).includes(id)
}

function validateMedia(media: SpeechToSpeechMediaInput): SpeechToSpeechCreateParams.Audio | SpeechToSpeechCreateParams.Video {
  if (!media || typeof media !== 'object') {
    throw new Error('media is required.')
  }
  if (media.type === 'audio') {
    if (!isValidSpeechToSpeechAudioUri(media.uri)) {
      throw new Error(
        'media.uri must be a valid HTTPS URL, runway URI, or data:audio URI within supported length limits.',
      )
    }
    return media
  }
  if (media.type === 'video') {
    if (!isValidSpeechToSpeechVideoUri(media.uri)) {
      throw new Error(
        'media.uri must be a valid HTTPS URL, runway URI, or data:video URI within supported length limits.',
      )
    }
    return media
  }
  throw new Error('media.type must be "audio" or "video".')
}

function validateVoice(voice: SpeechToSpeechCreateParams.Voice): SpeechToSpeechCreateParams.Voice {
  if (!voice || typeof voice !== 'object') {
    throw new Error('voice is required.')
  }
  if (voice.type !== 'runway-preset') {
    throw new Error('voice.type must be exactly "runway-preset".')
  }
  if (!isValidStsPresetVoiceId(voice.presetId)) {
    throw new Error(`voice.presetId must be one of the documented Runway preset IDs.`)
  }
  return voice
}

function validate(input: SpeechToSpeechInput): SpeechToSpeechCreateParams {
  if (input.model && input.model !== 'eleven_multilingual_sts_v2') {
    throw new Error('model must be exactly "eleven_multilingual_sts_v2".')
  }

  const params: SpeechToSpeechCreateParams = {
    model: 'eleven_multilingual_sts_v2',
    media: validateMedia(input.media),
    voice: validateVoice(input.voice),
  }

  if (typeof input.removeBackgroundNoise === 'boolean') {
    params.removeBackgroundNoise = input.removeBackgroundNoise
  }

  return params
}

/**
 * `POST /v1/speech_to_speech` — convert speech to another voice (`eleven_multilingual_sts_v2`).
 * Uses {@link createRunwayClient}, which sets `X-Runway-Version: 2024-11-06`.
 */
export async function speechToSpeech(input: SpeechToSpeechInput): Promise<GenerateResponse> {
  try {
    const createParams = validate(input)
    const client = createRunwayClient()
    const task = await client.speechToSpeech.create(createParams).waitForTaskOutput()
    const { outputUrl, details } = summarizeRunwayTaskOutput(task)

    return {
      ok: true,
      provider: 'runway',
      status: 200,
      message: 'Runway speech-to-speech conversion succeeded.',
      details: details || undefined,
      outputUrl: outputUrl || undefined,
      model: 'eleven_multilingual_sts_v2',
      taskId: (task as any)?.id,
      taskStatus: (task as any)?.status,
    }
  } catch (error) {
    return {
      ok: false,
      provider: 'runway',
      status: 500,
      message: error instanceof Error ? error.message : 'Unknown error.',
      model: 'eleven_multilingual_sts_v2',
    }
  }
}
