import type { CharacterPerformanceCreateParams } from '@runwayml/sdk/resources/character-performance'
import type { GenerateResponse } from '../../types/generation'
import { createRunwayClient } from './client'
import { summarizeRunwayTaskOutput } from './task'

/** Output `ratio` options for `act_two` character performance (SDK-aligned). */
export const CHARACTER_PERFORMANCE_RATIOS = [
  '1280:720',
  '720:1280',
  '960:960',
  '1104:832',
  '832:1104',
  '1584:672',
] as const

export type CharacterPerformanceRatio = (typeof CHARACTER_PERFORMANCE_RATIOS)[number]

export type CharacterPerformanceCharacter =
  | CharacterPerformanceCreateParams.Image
  | CharacterPerformanceCreateParams.Video

export type CharacterPerformanceReference = CharacterPerformanceCreateParams.Reference

export type ControlCharacterPerformanceInput = {
  /** Defaults to `act_two` when omitted. */
  model?: 'act_two'
  character: CharacterPerformanceCharacter
  reference: CharacterPerformanceReference
  seed?: number
  bodyControl?: boolean
  /** Integer 1–5 inclusive; API default is 3 when omitted. */
  expressionIntensity?: number
  ratio?: CharacterPerformanceRatio
  contentModeration?: CharacterPerformanceCreateParams.ContentModeration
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

function isDataImageUri(value: string): boolean {
  return /^data:image\/.{1,}$/i.test(value)
}

/** Image URI for character (`https`, `runway://`, or `data:image/`). */
export function isValidCharacterPerformanceImageUri(uri: string): boolean {
  if (typeof uri !== 'string' || uri.length < 13) return false
  if (isHttpsUri(uri) && uri.length <= 2048) return true
  if (isRunwayUri(uri) && uri.length <= 5000) return true
  if (isDataImageUri(uri) && uri.length <= 5242880) return true
  return false
}

/** Video URI for character or reference (`https`, `runway://`, or `data:video/`). */
export function isValidCharacterPerformanceVideoUri(uri: string): boolean {
  if (typeof uri !== 'string' || uri.length < 13) return false
  if (isHttpsUri(uri) && uri.length <= 2048) return true
  if (isRunwayUri(uri) && uri.length <= 5000) return true
  if (isDataVideoUri(uri) && uri.length <= 16777216) return true
  return false
}

function isValidSeed(seed: number): boolean {
  return Number.isInteger(seed) && seed >= 0 && seed <= 4294967295
}

function isPerformanceRatio(value: string): value is CharacterPerformanceRatio {
  return (CHARACTER_PERFORMANCE_RATIOS as readonly string[]).includes(value)
}

function validateInput(input: ControlCharacterPerformanceInput): CharacterPerformanceCreateParams {
  if (input.model && input.model !== 'act_two') {
    throw new Error('model must be exactly "act_two".')
  }

  const character = input.character
  if (!character || typeof character !== 'object') {
    throw new Error('character is required.')
  }
  if (character.type === 'image') {
    if (!isValidCharacterPerformanceImageUri(character.uri)) {
      throw new Error(
        'character.uri must be a valid HTTPS URL, runway URI, or data:image URI within supported length limits.',
      )
    }
  } else if (character.type === 'video') {
    if (!isValidCharacterPerformanceVideoUri(character.uri)) {
      throw new Error(
        'character.uri must be a valid HTTPS URL, runway URI, or data:video URI within supported length limits.',
      )
    }
  } else {
    throw new Error('character.type must be "image" or "video".')
  }

  const reference = input.reference
  if (!reference || reference.type !== 'video') {
    throw new Error('reference.type must be exactly "video".')
  }
  if (!isValidCharacterPerformanceVideoUri(reference.uri)) {
    throw new Error(
      'reference.uri must be a valid HTTPS URL, runway URI, or data:video URI within supported length limits.',
    )
  }

  if (typeof input.seed === 'number' && !isValidSeed(input.seed)) {
    throw new Error('seed must be an integer between 0 and 4294967295.')
  }

  if (
    typeof input.expressionIntensity === 'number' &&
    (!Number.isInteger(input.expressionIntensity) ||
      input.expressionIntensity < 1 ||
      input.expressionIntensity > 5)
  ) {
    throw new Error('expressionIntensity must be an integer between 1 and 5.')
  }

  if (typeof input.ratio === 'string' && !isPerformanceRatio(input.ratio)) {
    throw new Error(`ratio must be one of: ${CHARACTER_PERFORMANCE_RATIOS.join(', ')}`)
  }

  const threshold = input.contentModeration?.publicFigureThreshold
  if (
    threshold !== undefined &&
    threshold !== 'auto' &&
    threshold !== 'low'
  ) {
    throw new Error('contentModeration.publicFigureThreshold must be "auto" or "low".')
  }

  const params: CharacterPerformanceCreateParams = {
    model: 'act_two',
    character,
    reference,
  }

  if (typeof input.seed === 'number') {
    params.seed = input.seed
  }
  if (typeof input.bodyControl === 'boolean') {
    params.bodyControl = input.bodyControl
  }
  if (typeof input.expressionIntensity === 'number') {
    params.expressionIntensity = input.expressionIntensity
  }
  if (input.ratio) {
    params.ratio = input.ratio
  }
  if (input.contentModeration) {
    params.contentModeration = input.contentModeration
  }

  return params
}

/**
 * Runway `/v1/character_performance` — drive a character with a reference performance video (`act_two`).
 * Uses `X-Runway-Version: 2024-11-06` via {@link createRunwayClient}.
 */
export async function controlCharacterPerformance(
  input: ControlCharacterPerformanceInput,
): Promise<GenerateResponse> {
  try {
    const createParams = validateInput(input)
    const client = createRunwayClient()
    const task = await client.characterPerformance.create(createParams).waitForTaskOutput()
    const { outputUrl, details } = summarizeRunwayTaskOutput(task)

    return {
      ok: true,
      provider: 'runway',
      status: 200,
      message: 'Runway character performance (act_two) succeeded.',
      details: details || undefined,
      outputUrl: outputUrl || undefined,
      model: 'act_two',
      taskId: (task as any)?.id,
      taskStatus: (task as any)?.status,
    }
  } catch (error) {
    return {
      ok: false,
      provider: 'runway',
      status: 500,
      message: error instanceof Error ? error.message : 'Unknown error.',
      model: 'act_two',
    }
  }
}
