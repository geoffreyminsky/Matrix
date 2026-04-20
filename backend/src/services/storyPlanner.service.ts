import OpenAI from 'openai'
import { env } from '../config/env'
import type { CharacterProfile, ScenePlan, SupportedLanguage } from '../types/studio'

const DEFAULT_LANGUAGE: SupportedLanguage = 'english'

type StoryPlanPayload = {
  title: string
  characters: Array<{
    name: string
    role: string
    description: string
    visualStyle: string
  }>
  scenes: Array<{
    title: string
    summary: string
    location: string
    timeOfDay: string
    characters: string[]
    cameraDirection: string
  }>
}

function readString(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback
}

function readStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((entry): entry is string => typeof entry === 'string').map((entry) => entry.trim()).filter(Boolean)
}

function normalizePlan(input: StoryPlanPayload): { title: string; characters: CharacterProfile[]; scenes: ScenePlan[] } {
  const characters = input.characters.map((character, index) => ({
    id: `character_${index + 1}`,
    name: readString(character.name, `Character ${index + 1}`),
    role: readString(character.role, 'Supporting'),
    description: readString(character.description, 'No description provided'),
    visualStyle: readString(character.visualStyle, 'natural cinematic'),
    voiceProfile: 'neutral',
    language: DEFAULT_LANGUAGE,
    lipSync: false,
    assets: [],
  }))

  const scenes = input.scenes.map((scene, index) => ({
    id: `scene_${index + 1}`,
    title: readString(scene.title, `Scene ${index + 1}`),
    summary: readString(scene.summary, 'No summary'),
    location: readString(scene.location, 'unknown'),
    timeOfDay: readString(scene.timeOfDay, 'day'),
    characters: readStringArray(scene.characters),
    cameraDirection: readString(scene.cameraDirection, 'medium shot'),
  }))

  return {
    title: readString(input.title, 'Untitled Project'),
    characters,
    scenes,
  }
}

function parsePlanResponse(rawText: string): StoryPlanPayload {
  const parsed = JSON.parse(rawText) as Partial<StoryPlanPayload>
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('OpenAI returned invalid plan format.')
  }

  return {
    title: readString(parsed.title, 'Untitled Project'),
    characters: Array.isArray(parsed.characters) ? parsed.characters : [],
    scenes: Array.isArray(parsed.scenes) ? parsed.scenes : [],
  }
}

export async function splitStoryIntoScenes(story: string): Promise<{
  title: string
  characters: CharacterProfile[]
  scenes: ScenePlan[]
}> {
  if (!env.openAiApiKey) {
    throw new Error('OPENAI_API_KEY is not configured on the server.')
  }

  const client = new OpenAI({ apiKey: env.openAiApiKey })
  const prompt = [
    'Split the following story into cinematic scenes.',
    'Return ONLY valid JSON with shape:',
    '{"title":"...","characters":[{"name":"...","role":"...","description":"...","visualStyle":"..."}],"scenes":[{"title":"...","summary":"...","location":"...","timeOfDay":"...","characters":["..."],"cameraDirection":"..."}]}',
    'No markdown fences, no commentary.',
    `Story:\n${story}`,
  ].join('\n\n')

  const response = await client.responses.create({
    model: env.openAiModel,
    input: prompt,
  })

  const raw = response.output_text || '{}'
  const parsed = parsePlanResponse(raw)
  return normalizePlan(parsed)
}

