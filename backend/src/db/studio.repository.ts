import type { Pool } from 'pg'
import type { GenerationJob, StoryProject } from '../types/studio'
import { getPoolOrNull } from './pool'

const projectMemory = new Map<string, StoryProject>()
const jobMemory = new Map<string, GenerationJob>()

function hasDb(pool: Pool | null): pool is Pool {
  return !!pool
}

export async function ensureStudioSchema(): Promise<void> {
  const db = getPoolOrNull()
  if (!db) return

  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `)

    await db.query(`
      CREATE TABLE IF NOT EXISTS jobs (
        id TEXT PRIMARY KEY,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `)
  } catch {
    // Dev mode can continue without DB; repository falls back to memory.
  }
}

export async function saveProject(project: StoryProject): Promise<void> {
  const db = getPoolOrNull()
  if (!hasDb(db)) {
    projectMemory.set(project.id, project)
    return
  }

  try {
    await db.query(
      `INSERT INTO projects (id, payload, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (id) DO UPDATE SET payload = $2::jsonb, updated_at = NOW()`,
      [project.id, JSON.stringify(project)],
    )
  } catch {
    projectMemory.set(project.id, project)
  }
}

export async function getProjectById(projectId: string): Promise<StoryProject | null> {
  const db = getPoolOrNull()
  if (!hasDb(db)) {
    return projectMemory.get(projectId) || null
  }

  try {
    const result = await db.query<{ payload: StoryProject }>('SELECT payload FROM projects WHERE id = $1', [projectId])
    if (!result.rows[0]) return null
    return result.rows[0].payload
  } catch {
    return projectMemory.get(projectId) || null
  }
}

export async function saveJob(job: GenerationJob): Promise<void> {
  const db = getPoolOrNull()
  if (!hasDb(db)) {
    jobMemory.set(job.id, job)
    return
  }

  try {
    await db.query(
      `INSERT INTO jobs (id, payload, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (id) DO UPDATE SET payload = $2::jsonb, updated_at = NOW()`,
      [job.id, JSON.stringify(job)],
    )
  } catch {
    jobMemory.set(job.id, job)
  }
}

export async function getJobById(jobId: string): Promise<GenerationJob | null> {
  const db = getPoolOrNull()
  if (!hasDb(db)) {
    return jobMemory.get(jobId) || null
  }

  try {
    const result = await db.query<{ payload: GenerationJob }>('SELECT payload FROM jobs WHERE id = $1', [jobId])
    if (!result.rows[0]) return null
    return result.rows[0].payload
  } catch {
    return jobMemory.get(jobId) || null
  }
}

export async function listQueuedJobs(): Promise<GenerationJob[]> {
  const db = getPoolOrNull()
  if (!hasDb(db)) {
    return [...jobMemory.values()].filter((job) => job.status === 'queued')
  }

  try {
    const result = await db.query<{ payload: GenerationJob }>(
      `SELECT payload FROM jobs WHERE payload->>'status' = 'queued' ORDER BY updated_at ASC LIMIT 10`,
    )
    return result.rows.map((row) => row.payload)
  } catch {
    return [...jobMemory.values()].filter((job) => job.status === 'queued')
  }
}

