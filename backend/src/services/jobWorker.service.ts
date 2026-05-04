import { env } from '../config/env'
import { getJobById, listQueuedJobs, saveJob } from '../db/studio.repository'
import type { GenerateResponse } from '../types/generation'
import { detectRemoteMediaKind, imageToVideo, videoToVideoWithGen4Aleph } from './runway'
import type { GenerationJob, RemixConfig, VideoOutputConfig } from '../types/studio'

let workerStarted = false

function nowIso(): string {
  return new Date().toISOString()
}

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

async function processJob(job: GenerationJob): Promise<void> {
  const processing: GenerationJob = { ...job, status: 'processing', updatedAt: nowIso() }
  await saveJob(processing)

  try {
    await new Promise((resolve) => setTimeout(resolve, env.defaultJobDelayMs))
    const input = processing.input
    const primaryUrl = pickPrimaryMediaUrl(input.assets)
    if (!primaryUrl) {
      throw new Error('Generation job has no usable media URLs.')
    }

    const promptText =
      processing.kind === 'remix'
        ? buildRemixPrompt(input as RemixConfig)
        : buildVideoOutputPrompt(input as VideoOutputConfig)

    const durationSeconds =
      processing.kind === 'video_output'
        ? Math.max(2, Math.min(10, Math.round((input as VideoOutputConfig).durationSeconds || 8)))
        : 8

    let outputUrl: string
    if (detectRemoteMediaKind(primaryUrl) === 'video') {
      const response = await videoToVideoWithGen4Aleph({
        videoUri: primaryUrl,
        promptText,
      })
      if (!response.ok) {
        throw new Error(response.message || 'Runway video-to-video generation failed.')
      }
      outputUrl = resolveGenerationOutputUrl(response)
      if (!outputUrl) {
        throw new Error('Runway video-to-video completed without output URL.')
      }
    } else {
      outputUrl = await imageToVideo({
        promptText,
        durationSeconds,
        promptMediaUrl: primaryUrl,
      })
    }

    const done: GenerationJob = {
      ...processing,
      status: 'completed',
      outputUrl,
      updatedAt: nowIso(),
    }
    await saveJob(done)
  } catch (error) {
    const failed: GenerationJob = {
      ...processing,
      status: 'failed',
      error: error instanceof Error ? error.message : 'Unknown job worker error',
      updatedAt: nowIso(),
    }
    await saveJob(failed)
  }
}

export function startJobWorker(): void {
  if (workerStarted) return
  workerStarted = true

  setInterval(async () => {
    try {
      const jobs = await listQueuedJobs()
      for (const job of jobs) {
        const freshest = await getJobById(job.id)
        if (!freshest || freshest.status !== 'queued') continue
        await processJob(freshest)
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown worker error'
      console.warn(`[job-worker] ${message}`)
    }
  }, 2000)
}
