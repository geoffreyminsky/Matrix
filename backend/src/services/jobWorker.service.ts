import { env } from '../config/env'
import { getJobById, listQueuedJobs, saveJob } from '../db/studio.repository'
import { generateVideoWithRunway } from './runway.service'
import type { GenerationJob } from '../types/studio'

let workerStarted = false

function nowIso(): string {
  return new Date().toISOString()
}

async function processJob(job: GenerationJob): Promise<void> {
  const processing: GenerationJob = { ...job, status: 'processing', updatedAt: nowIso() }
  await saveJob(processing)

  try {
    await new Promise((resolve) => setTimeout(resolve, env.defaultJobDelayMs))
    const input = processing.input
    const outputUrl = await generateVideoWithRunway({
      promptText: input.prompt,
      durationSeconds: 'durationSeconds' in input ? input.durationSeconds : 5,
      promptMediaUrl: input.assets[0],
    })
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

