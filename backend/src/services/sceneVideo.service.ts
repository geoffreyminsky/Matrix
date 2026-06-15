import { env } from '../config/env'
import type { CharacterProfile, ScenePlan } from '../types/studio'
import { generateSceneKeyframe } from './sceneImage.service'
import { imageToVideo } from './runway'

const MAX_PROMPT_LENGTH = 1000

function buildMotionPrompt(scene: ScenePlan): string {
  const parts = [
    scene.imagePrompt?.trim() || scene.summary?.trim(),
    scene.cameraDirection && `Camera movement: ${scene.cameraDirection}.`,
    'Subtle cinematic motion, natural movement, film quality.',
  ].filter(Boolean)
  const base = parts.join(' ')
  return base.length > MAX_PROMPT_LENGTH ? base.slice(0, MAX_PROMPT_LENGTH) : base
}

export async function generateSceneVideoClip(
  scene: ScenePlan,
  characters: CharacterProfile[],
): Promise<{ videoUrl: string; imageUrl: string; durationSeconds: number }> {
  let imageUrl = scene.imageUrl?.trim()
  if (!imageUrl) {
    imageUrl = await generateSceneKeyframe(scene, characters)
  }

  const durationSeconds = Math.max(2, Math.min(10, env.sceneClipDurationSeconds))
  const videoUrl = await imageToVideo({
    promptText: buildMotionPrompt(scene),
    durationSeconds,
    promptMediaUrl: imageUrl,
  })

  return { videoUrl, imageUrl, durationSeconds }
}
