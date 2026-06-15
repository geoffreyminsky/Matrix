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

type ChunkScenesPayload = {
  scenes: StoryPlanPayload['scenes']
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

function estimateTargetSceneCount(story: string): number {
  const words = story.trim().split(/\s+/).filter(Boolean).length
  const fromLength = Math.ceil(words / 12)
  return Math.max(env.minFilmScenes, Math.min(env.maxFilmScenes, fromLength))
}

function splitStoryIntoChunks(story: string, chunkCount: number): string[] {
  const trimmed = story.trim()
  const paragraphs = trimmed.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)

  if (paragraphs.length >= chunkCount) {
    const chunks: string[] = Array.from({ length: chunkCount }, () => '')
    paragraphs.forEach((paragraph, index) => {
      chunks[index % chunkCount] += (chunks[index % chunkCount] ? '\n\n' : '') + paragraph
    })
    return chunks.filter((chunk) => chunk.trim())
  }

  const words = trimmed.split(/\s+/).filter(Boolean)
  const wordsPerChunk = Math.ceil(words.length / chunkCount)
  const chunks: string[] = []
  for (let index = 0; index < chunkCount; index++) {
    const slice = words.slice(index * wordsPerChunk, (index + 1) * wordsPerChunk).join(' ')
    if (slice.trim()) chunks.push(slice.trim())
  }
  return chunks.length > 0 ? chunks : [trimmed]
}

function distributeSceneCounts(totalScenes: number, chunkCount: number): number[] {
  const base = Math.floor(totalScenes / chunkCount)
  const remainder = totalScenes % chunkCount
  return Array.from({ length: chunkCount }, (_, index) => base + (index < remainder ? 1 : 0))
}

function normalizeCharacters(input: StoryPlanPayload['characters']): CharacterProfile[] {
  return input.map((character, index) => ({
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
}

function normalizeScenes(input: StoryPlanPayload['scenes'], idOffset: number): ScenePlan[] {
  return input.map((scene, index) => ({
    id: `scene_${idOffset + index + 1}`,
    title: readString(scene.title, `Scene ${idOffset + index + 1}`),
    summary: readString(scene.summary, 'No summary'),
    imagePrompt: readString(scene.imagePrompt, '') || fallbackSceneImagePrompt(scene),
    location: readString(scene.location, 'unknown'),
    timeOfDay: readString(scene.timeOfDay, 'day'),
    characters: readStringArray(scene.characters),
    cameraDirection: readString(scene.cameraDirection, 'medium shot'),
    videoStatus: 'pending' as const,
  }))
}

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

function parseChunkScenesResponse(rawText: string): ChunkScenesPayload {
  const cleaned = extractJsonObjectBlock(rawText)
  const parsed = JSON.parse(cleaned) as Partial<ChunkScenesPayload>
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('OpenAI returned invalid chunk scene format.')
  }
  return { scenes: Array.isArray(parsed.scenes) ? parsed.scenes : [] }
}

const CHARACTER_PROMPT = `You are an expert film casting director.
Analyze the full story and return ONLY valid JSON with title and characters.

JSON shape:
{
  "title": "Working film title",
  "characters": [
    { "name": "...", "role": "...", "description": "...", "visualStyle": "..." }
  ]
}

Rules:
- Include every major and recurring character.
- visualStyle should describe wardrobe, age, and cinematic look.`

const CHUNK_SCENE_PROMPT = `You are an expert film storyboard artist.
Split ONE story segment into exactly N cinematic scenes (~10 seconds of screen time each).

Return ONLY valid JSON:
{
  "scenes": [
    {
      "title": "...",
      "summary": "1-2 sentences",
      "imagePrompt": "Detailed visual paragraph for AI image-to-video. No dialogue. No on-screen text.",
      "location": "...",
      "timeOfDay": "...",
      "characters": ["Name1"],
      "cameraDirection": "e.g. wide establishing, dolly in, close-up"
    }
  ]
}

Rules:
- Produce EXACTLY the requested number of scenes, in narrative order.
- Use only character names from the provided roster.
- Each scene = ~10 seconds when animated.
- imagePrompt must be self-contained and visual-only.`

async function callOpenAiJson(userContent: string): Promise<string> {
  if (!env.openAiApiKey) {
    throw new Error('OPENAI_API_KEY is not configured on the server.')
  }

  const client = new OpenAI({ apiKey: env.openAiApiKey })
  const attempts: Array<() => Promise<string>> = [
    async () => {
      const r = await client.chat.completions.create({
        model: env.openAiModel,
        messages: [
          { role: 'system', content: 'You reply with JSON only.' },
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
          { role: 'system', content: 'You reply with JSON only.' },
          { role: 'user', content: userContent },
        ],
      })
      return r.choices[0]?.message?.content || '{}'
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

async function extractCharactersAndTitle(story: string): Promise<{ title: string; characters: CharacterProfile[] }> {
  const raw = await callOpenAiJson(`${CHARACTER_PROMPT}\n\nStory:\n---\n${story}\n---`)
  const parsed = parsePlanResponse(raw)
  if (!parsed.characters.length) {
    throw new Error('OpenAI returned no characters. Try again with a clearer story.')
  }
  return {
    title: parsed.title,
    characters: normalizeCharacters(parsed.characters),
  }
}

async function planChunkScenes(
  chunkText: string,
  sceneCount: number,
  characters: CharacterProfile[],
  chunkIndex: number,
  chunkTotal: number,
): Promise<StoryPlanPayload['scenes']> {
  const roster = characters.map((c) => `${c.name} (${c.role}): ${c.description}`).join('\n')
  const userContent = `${CHUNK_SCENE_PROMPT.replace('exactly N', `exactly ${sceneCount}`)}

Character roster (use exact names):
${roster}

This is PART ${chunkIndex + 1} of ${chunkTotal} of a feature-length film (target 10+ minutes total).

Story segment:
---
${chunkText}
---`

  const raw = await callOpenAiJson(userContent)
  const parsed = parseChunkScenesResponse(raw)
  if (!parsed.scenes.length) {
    throw new Error(`OpenAI returned no scenes for story part ${chunkIndex + 1}.`)
  }
  return parsed.scenes
}

export async function splitStoryIntoScenes(story: string): Promise<{
  title: string
  characters: CharacterProfile[]
  scenes: ScenePlan[]
}> {
  const targetScenes = estimateTargetSceneCount(story)
  const chunkCount = Math.max(1, Math.ceil(targetScenes / env.scenesPerPlannerChunk))
  const sceneCounts = distributeSceneCounts(targetScenes, chunkCount)
  const chunks = splitStoryIntoChunks(story, chunkCount)

  const { title, characters } = await extractCharactersAndTitle(story)

  const allScenes: ScenePlan[] = []
  for (let index = 0; index < chunks.length; index++) {
    const chunkScenes = await planChunkScenes(
      chunks[index],
      sceneCounts[index] ?? env.scenesPerPlannerChunk,
      characters,
      index,
      chunks.length,
    )
    allScenes.push(...normalizeScenes(chunkScenes, allScenes.length))
  }

  if (allScenes.length < env.minFilmScenes) {
    throw new Error(
      `Only ${allScenes.length} scenes were planned; need at least ${env.minFilmScenes} for a 10+ minute film. Try a longer story or adjust MIN_FILM_SCENES.`,
    )
  }

  return { title, characters, scenes: allScenes }
}

export function estimateFilmRuntimeMinutes(sceneCount: number): number {
  return Math.round(((sceneCount * env.sceneClipDurationSeconds) / 60) * 10) / 10
}
