import type { CharacterProfile, ScenePlan, StoryPlan } from './types'

function toKebabId(value: string, fallback: string) {
  const normalized = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return normalized || fallback
}

function parseJsonFromText(text: string) {
  const firstBrace = text.indexOf('{')
  const lastBrace = text.lastIndexOf('}')
  if (firstBrace < 0 || lastBrace < 0 || firstBrace >= lastBrace) {
    throw new Error('No JSON object found in response.')
  }

  const rawJson = text.slice(firstBrace, lastBrace + 1)
  return JSON.parse(rawJson) as Record<string, unknown>
}

function coerceCharacters(input: unknown): CharacterProfile[] {
  if (!Array.isArray(input)) return []

  return input.map((item, index) => {
    const character = typeof item === 'object' && item !== null ? item : {}
    const name = String((character as Record<string, unknown>).name || `Character ${index + 1}`)
    const fallbackId = `character-${index + 1}`
    return {
      id: toKebabId(String((character as Record<string, unknown>).id || name), fallbackId),
      name,
      role: String((character as Record<string, unknown>).role || 'Supporting role'),
      description: String(
        (character as Record<string, unknown>).description || 'No description provided.',
      ),
      visualStyle: String(
        (character as Record<string, unknown>).visualStyle || 'Natural cinematic style',
      ),
    }
  })
}

function coerceScenes(input: unknown, characters: CharacterProfile[]): ScenePlan[] {
  if (!Array.isArray(input)) return []

  const allowedCharacterIds = new Set(characters.map((character) => character.id))

  return input.map((item, index) => {
    const scene = typeof item === 'object' && item !== null ? item : {}
    const title = String((scene as Record<string, unknown>).title || `Scene ${index + 1}`)
    const fallbackId = `scene-${index + 1}`
    const rawCharacters = (scene as Record<string, unknown>).characters
    const rawCharacterIds: unknown[] = Array.isArray(rawCharacters) ? rawCharacters : []
    const charactersForScene = rawCharacterIds
      .map((entry) => String(entry))
      .filter((id) => allowedCharacterIds.has(id))

    return {
      id: toKebabId(String((scene as Record<string, unknown>).id || title), fallbackId),
      title,
      summary: String((scene as Record<string, unknown>).summary || 'No summary provided.'),
      location: String((scene as Record<string, unknown>).location || 'Unknown location'),
      timeOfDay: String((scene as Record<string, unknown>).timeOfDay || 'Unknown'),
      characters: charactersForScene,
      cameraDirection: String(
        (scene as Record<string, unknown>).cameraDirection || 'Medium shot, eye-level framing',
      ),
    }
  })
}

export function parseStoryPlan(outputText: string): StoryPlan {
  const parsed = parseJsonFromText(outputText)
  const characters = coerceCharacters(parsed.characters)
  const scenes = coerceScenes(parsed.scenes, characters)

  if (characters.length === 0 || scenes.length === 0) {
    throw new Error('Response did not contain enough character or scene data.')
  }

  return {
    title: String(parsed.title || 'Untitled Story'),
    logline: String(parsed.logline || 'No logline provided.'),
    tone: String(parsed.tone || 'Cinematic'),
    characters,
    scenes,
  }
}
