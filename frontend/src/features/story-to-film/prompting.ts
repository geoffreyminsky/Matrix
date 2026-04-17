import type { CharacterProfile, ScenePlan, StoryPlan } from './types'

export function buildStoryPlanPrompt(storyIdea: string) {
  return `
You are a film development assistant.
Convert the user's story idea into a structured production plan.

Return only valid JSON with this exact schema:
{
  "title": "string",
  "logline": "string",
  "tone": "string",
  "characters": [
    {
      "id": "short-kebab-id",
      "name": "string",
      "role": "string",
      "description": "string",
      "visualStyle": "string"
    }
  ],
  "scenes": [
    {
      "id": "short-kebab-id",
      "title": "string",
      "summary": "string",
      "location": "string",
      "timeOfDay": "string",
      "characters": ["character-id-1", "character-id-2"],
      "cameraDirection": "string"
    }
  ]
}

Create 3-6 characters and exactly 5 scenes.
Keep each summary concise (1-2 sentences).

User story idea:
${storyIdea}
  `.trim()
}

export function buildRunwayPrompt(scene: ScenePlan, plan: StoryPlan) {
  const characterDescriptions = scene.characters
    .map((characterId) => plan.characters.find((character) => character.id === characterId))
    .filter((character): character is CharacterProfile => Boolean(character))
    .map(
      (character) =>
        `${character.name} (${character.role}): ${character.description}. Look: ${character.visualStyle}.`,
    )
    .join(' ')

  return [
    `Cinematic still frame from scene "${scene.title}".`,
    `Scene summary: ${scene.summary}`,
    `Location: ${scene.location}. Time: ${scene.timeOfDay}.`,
    `Camera direction: ${scene.cameraDirection}.`,
    `Tone: ${plan.tone}.`,
    `Characters: ${characterDescriptions || 'No visible characters.'}`,
    'Ultra-detailed, coherent character continuity, dramatic lighting, production-ready composition.',
  ].join(' ')
}
