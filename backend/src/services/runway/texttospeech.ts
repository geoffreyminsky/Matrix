import type { TextToSpeechCreateParams } from '@runwayml/sdk/resources/text-to-speech'
import type { GenerateResponse } from '../../types/generation'
import { createRunwayClient } from './client'
import { summarizeRunwayTaskOutput } from './task'
import { isValidStsPresetVoiceId } from './speechtospeech'

/** Same preset IDs as STS; aligned with `eleven_multilingual_v2` Runway preset voices. */
export type RunwayTtsPresetVoiceId = TextToSpeechCreateParams.Voice['presetId']

export type TextToSpeechElevenInput = {
  model?: 'eleven_multilingual_v2'
  promptText: string
  voice: TextToSpeechCreateParams.Voice
}

function validateVoice(voice: TextToSpeechCreateParams.Voice): TextToSpeechCreateParams.Voice {
  if (!voice || typeof voice !== 'object') {
    throw new Error('voice is required.')
  }
  if (voice.type !== 'runway-preset') {
    throw new Error('voice.type must be exactly "runway-preset".')
  }
  if (!isValidStsPresetVoiceId(voice.presetId)) {
    throw new Error('voice.presetId must be one of the documented Runway preset IDs.')
  }
  return voice
}

function validate(input: TextToSpeechElevenInput): TextToSpeechCreateParams {
  if (input.model && input.model !== 'eleven_multilingual_v2') {
    throw new Error('model must be exactly "eleven_multilingual_v2".')
  }

  const promptText = (input.promptText ?? '').trim()
  if (!promptText || promptText.length > 1000) {
    throw new Error('promptText must be a non-empty string with 1 to 1000 characters.')
  }

  return {
    model: 'eleven_multilingual_v2',
    promptText,
    voice: validateVoice(input.voice),
  }
}

/**
 * `POST /v1/text_to_speech` — generate speech from text (`eleven_multilingual_v2`).
 * Uses {@link createRunwayClient}, which sets `X-Runway-Version: 2024-11-06`.
 */
export async function textToSpeech(input: TextToSpeechElevenInput): Promise<GenerateResponse> {
  try {
    const createParams = validate(input)
    const client = createRunwayClient()
    const task = await client.textToSpeech.create(createParams).waitForTaskOutput()
    const { outputUrl, details } = summarizeRunwayTaskOutput(task)

    return {
      ok: true,
      provider: 'runway',
      status: 200,
      message: 'Runway text-to-speech generation succeeded.',
      details: details || undefined,
      outputUrl: outputUrl || undefined,
      model: 'eleven_multilingual_v2',
      taskId: (task as any)?.id,
      taskStatus: (task as any)?.status,
    }
  } catch (error) {
    return {
      ok: false,
      provider: 'runway',
      status: 500,
      message: error instanceof Error ? error.message : 'Unknown error.',
      model: 'eleven_multilingual_v2',
    }
  }
}
