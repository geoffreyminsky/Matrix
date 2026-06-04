import type { GenerateResponse } from '../types/generation'
import type { CharacterProfile, ScenePlan } from '../types/studio'
import { TextOrImageToImageWithGen4image, detectRemoteMediaKind } from './runway'

const SCENE_IMAGE_RATIO = '1280:720'
const MAX_REFERENCE_IMAGES = 3
const MAX_PROMPT_LENGTH = 1000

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

function sanitizeTag(value: string): string {
  const cleaned = value.replace(/[^a-zA-Z0-9]/g, '')
  return cleaned ? cleaned.slice(0, 16) : 'ref'
}

/** Collects up to 3 image (not video) reference URLs from characters present in the scene. */
function collectReferenceImages(
  scene: ScenePlan,
  characters: CharacterProfile[],
): Array<{ uri: string; tag: string }> {
  const present = scene.characters.map((name) => name.trim().toLowerCase()).filter(Boolean)
  const refs: Array<{ uri: string; tag: string }> = []
  const seen = new Set<string>()

  for (const character of characters) {
    if (present.length > 0 && !present.includes(character.name.trim().toLowerCase())) continue
    for (const asset of character.assets) {
      const uri = asset?.trim()
      if (!uri || seen.has(uri)) continue
      if (detectRemoteMediaKind(uri) !== 'image') continue
      refs.push({ uri, tag: sanitizeTag(character.name) })
      seen.add(uri)
      if (refs.length >= MAX_REFERENCE_IMAGES) return refs
    }
  }
  return refs
}

function buildPrompt(scene: ScenePlan): string {
  const base = scene.imagePrompt?.trim() || scene.summary?.trim() || scene.title?.trim() || 'Cinematic film still.'
  return base.length > MAX_PROMPT_LENGTH ? base.slice(0, MAX_PROMPT_LENGTH) : base
}

/** Generates a single Runway keyframe image for a scene and returns its URL. */
export async function generateSceneKeyframe(
  scene: ScenePlan,
  characters: CharacterProfile[],
): Promise<string> {
  const prompt = buildPrompt(scene)
  const referenceImages = collectReferenceImages(scene, characters)

  const response = await TextOrImageToImageWithGen4image(prompt, referenceImages, SCENE_IMAGE_RATIO)
  if (!response.ok) {
    throw new Error(response.message || 'Runway scene image generation failed.')
  }

  const outputUrl = resolveOutputUrl(response)
  if (!outputUrl) {
    throw new Error('Runway scene image generation completed without an output URL.')
  }
  return outputUrl
}
