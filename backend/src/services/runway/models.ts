export const RUNWAY_VIDEO_MODELS = [
  'gen4.5',
  'gen4_turbo',
  'gen4_aleph',
  'act_two',
  'veo3',
  'veo3.1',
  'veo3.1_fast',
] as const

export const RUNWAY_IMAGE_MODELS = ['gen4_image', 'gen4_image_turbo', 'gemini_2.5_flash'] as const

export type RunwayVideoModel = (typeof RUNWAY_VIDEO_MODELS)[number]
export type RunwayImageModel = (typeof RUNWAY_IMAGE_MODELS)[number]

const VIDEO_MODEL_ALIAS: Record<string, RunwayVideoModel> = {
  'gen4.5': 'gen4.5',
  gen4_5: 'gen4.5',
  gen4_turbo: 'gen4_turbo',
  gen4_aleph: 'gen4_aleph',
  act_two: 'act_two',
  veo3: 'veo3',
  veo3_1: 'veo3.1',
  'veo3.1': 'veo3.1',
  veo3_1_fast: 'veo3.1_fast',
  'veo3.1_fast': 'veo3.1_fast',
}

const IMAGE_MODEL_ALIAS: Record<string, RunwayImageModel> = {
  gen4_image: 'gen4_image',
  gen4_image_turbo: 'gen4_image_turbo',
  gemini_2_5_flash: 'gemini_2.5_flash',
  'gemini_2.5_flash': 'gemini_2.5_flash',
}

function normalizeKey(value: string): string {
  return value.trim().toLowerCase().replace(/-/g, '_')
}

export function normalizeRunwayVideoModel(value: string | undefined): RunwayVideoModel {
  const key = normalizeKey(value || '')
  return VIDEO_MODEL_ALIAS[key] || 'gen4.5'
}

export function normalizeRunwayImageModel(value: string | undefined): RunwayImageModel {
  const key = normalizeKey(value || '')
  return IMAGE_MODEL_ALIAS[key] || 'gen4_image'
}

