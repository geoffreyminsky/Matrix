import type { GenerateResponse } from '../types/generation'
import type { RemixConfig, VideoOutputConfig } from '../types/studio'
import { detectRemoteMediaKind, imageToVideo, videoToVideoWithGen4Aleph } from './runway'

function pickPrimaryMediaUrl(assets: string[]): string | undefined {
  for (const url of assets) {
    if (!url?.trim()) continue
    if (detectRemoteMediaKind(url) === 'video') return url.trim()
  }
  const first = assets.find((u) => u?.trim())
  return first?.trim()
}

function buildRemixPrompt(input: RemixConfig): string {
  return [
    input.prompt.trim(),
    '',
    'Remix and combine the supplied clips into one coherent video following the description above.',
    `Voice performance direction: age ${input.age}, tone ${input.tone}, accent ${input.accent}.`,
    `Target spoken language (dub / narration): ${input.language}.`,
    input.lipSync
      ? 'Prioritize accurate lip-sync wherever faces and dialogue are present.'
      : 'Natural performances; strict lip-sync is not required.',
  ].join('\n')
}

function buildVideoOutputPrompt(input: VideoOutputConfig): string {
  return [
    input.prompt.trim(),
    '',
    `Overall look / style: ${input.style}.`,
    `Voice / delivery profile: ${input.voiceProfile}. Language: ${input.language}.`,
    input.lipSync
      ? 'If dialogue or narration is implied, synchronize mouth movement for lip-sync.'
      : 'Focus on cinematic visuals and motion unless dialogue is explicit in the prompt.',
    'Preserve the texture and intent of the primary reference media.',
  ].join('\n')
}

function resolveGenerationOutputUrl(response: GenerateResponse): string {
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

async function generateFromConfig(
  config: RemixConfig | VideoOutputConfig,
  mode: 'remix' | 'video_output',
): Promise<string> {
  const primaryUrl = pickPrimaryMediaUrl(config.assets)
  if (!primaryUrl) {
    throw new Error('No usable media URLs were provided.')
  }

  const promptText =
    mode === 'remix'
      ? buildRemixPrompt(config as RemixConfig)
      : buildVideoOutputPrompt(config as VideoOutputConfig)

  const durationSeconds =
    mode === 'video_output'
      ? Math.max(2, Math.min(10, Math.round((config as VideoOutputConfig).durationSeconds || 8)))
      : 8

  if (detectRemoteMediaKind(primaryUrl) === 'video') {
    const response = await videoToVideoWithGen4Aleph({
      videoUri: primaryUrl,
      promptText,
    })
    if (!response.ok) {
      throw new Error(response.message || 'Runway video-to-video generation failed.')
    }
    const outputUrl = resolveGenerationOutputUrl(response)
    if (!outputUrl) {
      throw new Error('Runway video-to-video completed without output URL.')
    }
    return outputUrl
  }

  return imageToVideo({
    promptText,
    durationSeconds,
    promptMediaUrl: primaryUrl,
  })
}

export async function generateRemixVideo(config: RemixConfig): Promise<string> {
  return generateFromConfig(config, 'remix')
}

export async function generateOutputVideo(config: VideoOutputConfig): Promise<string> {
  return generateFromConfig(config, 'video_output')
}
