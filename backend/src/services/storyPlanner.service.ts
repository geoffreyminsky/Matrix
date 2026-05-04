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
    imagePrompt: string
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

function fallbackSceneImagePrompt(scene: {
  summary?: string
  location?: string
  timeOfDay?: string
  cameraDirection?: string
  title?: string
}): string {
  const parts = [
    scene.summary,
    scene.location && `Setting: ${scene.location}`,
    scene.timeOfDay && `Time of day: ${scene.timeOfDay}`,
    scene.cameraDirection && `Camera: ${scene.cameraDirection}`,
    scene.title && `Scene: ${scene.title}`,
  ].filter(Boolean)
  const base = parts.join('. ')
  return base
    ? `${base}. Cinematic film still, shallow depth of field, detailed textures, no text overlays.`
    : 'Cinematic film still, atmospheric lighting, detailed environment, no text overlays.'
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
    imagePrompt: readString(scene.imagePrompt, '') || fallbackSceneImagePrompt(scene),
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

/** Strip markdown fences or grab outermost `{ ... }` from model output. */
function extractJsonObjectBlock(text: string): string {
  const t = text.trim()
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (fence?.[1]) return fence[1].trim()
  const start = t.indexOf('{')
  const end = t.lastIndexOf('}')
  if (start >= 0 && end > start) return t.slice(start, end + 1)
  return t
}

function parsePlanResponse(rawText: string): StoryPlanPayload {
  const cleaned = extractJsonObjectBlock(rawText)
  const parsed = JSON.parse(cleaned) as Partial<StoryPlanPayload>
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('OpenAI returned invalid plan format.')
  }

  return {
    title: readString(parsed.title, 'Untitled Project'),
    characters: Array.isArray(parsed.characters) ? parsed.characters : [],
    scenes: Array.isArray(parsed.scenes) ? parsed.scenes : [],
  }
}

const SYSTEM_PROMPT = `You are an expert film storyboard artist and casting director.
You split narratives into ordered cinematic scenes and propose detailed visual prompts for each scene's keyframe image (for AI image/video tools).

Return ONLY valid JSON. No markdown, no commentary outside JSON.

Required JSON shape:
{
  "title": "Working film title",
  "characters": [
    { "name": "...", "role": "...", "description": "...", "visualStyle": "..." }
  ],
  "scenes": [
    {
      "title": "...",
      "summary": "2–4 sentences of what happens",
      "imagePrompt": "One detailed paragraph: single cinematic still / keyframe — subjects, wardrobe, blocking, environment, lighting, lens mood, color palette. Suitable for text-to-image or image-to-video. No dialogue lines. No on-screen text.",
      "location": "...",
      "timeOfDay": "...",
      "characters": ["Name1", "Name2"],
      "cameraDirection": "e.g. wide establishing, over-the-shoulder, close-up"
    }
  ]
}

Rules:
- Produce between 4 and 14 scenes in narrative order.
- imagePrompt must be self-contained and visual-only (no meta instructions).
- characters[] per scene lists names of characters physically present (use exact names from characters list).
- Infer major speaking roles for characters[] array in JSON root as needed from the story.`

async function fetchStructuredPlan(story: string): Promise<string> {
  const client = new OpenAI({ apiKey: env.openAiApiKey })
  const userContent = `${SYSTEM_PROMPT}\n\nStory to analyze:\n---\n${story}\n---`

  const attempts: Array<() => Promise<string>> = [
    async () => {
      const r = await client.chat.completions.create({
        model: env.openAiModel,
        messages: [
          { role: 'system', content: 'You reply with JSON only, following the user instructions exactly.' },
          { role: 'user', content: userContent },
        ],
        response_format: { type: 'json_object' },
      })
      return r.choices[0]?.message?.content || '{}'
    },
    async () => {
      const r = await client.chat.completions.create({
        model: env.openAiModel,
        messages: [
          { role: 'system', content: 'You reply with JSON only, following the user instructions exactly.' },
          { role: 'user', content: userContent },
        ],
      })
      return r.choices[0]?.message?.content || '{}'
    },
    async () => {
      const r = await client.responses.create({
        model: env.openAiModel,
        input: userContent,
      })
      return r.output_text || '{}'
    },
  ]

  let lastError: unknown
  for (const run of attempts) {
    try {
      const raw = await run()
      const trimmed = extractJsonObjectBlock(raw)
      if (trimmed.startsWith('{')) return trimmed
    } catch (error) {
      lastError = error
    }
  }
  throw lastError instanceof Error ? lastError : new Error('OpenAI request failed for story planning.')
}

export async function splitStoryIntoScenes(story: string): Promise<{
  title: string
  characters: CharacterProfile[]
  scenes: ScenePlan[]
}> {
  if (!env.openAiApiKey) {
    throw new Error('OPENAI_API_KEY is not configured on the server.')
  }

  const raw = await fetchStructuredPlan(story)
  const parsed = parsePlanResponse(raw)
  if (!parsed.characters.length) {
    throw new Error('OpenAI returned no characters. Try again with a clearer story.')
  }
  if (!parsed.scenes.length) {
    throw new Error('OpenAI returned no scenes. Try again or adjust your OPENAI_MODEL.')
  }
  return normalizePlan(parsed)
}
