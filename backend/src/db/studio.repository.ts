import type { Pool } from 'pg'
import type { StoryProject } from '../types/studio'
import { getPoolOrNull } from './pool'

const projectMemory = new Map<string, StoryProject>()

function normalizeStoryProject(project: StoryProject): StoryProject {
  return {
    ...project,
    scenes: project.scenes.map((scene, index) => {
      const img =
        typeof scene.imagePrompt === 'string' && scene.imagePrompt.trim().length > 0
          ? scene.imagePrompt.trim()
          : ''
      const fallback = [
        scene.summary,
        scene.location && scene.location !== 'unknown' ? `Setting: ${scene.location}` : '',
        scene.timeOfDay ? `Time: ${scene.timeOfDay}` : '',
        scene.cameraDirection ? `Shot: ${scene.cameraDirection}` : '',
      ]
        .filter(Boolean)
        .join('. ')
      return {
        ...scene,
        imagePrompt:
          img ||
          (fallback
            ? `${fallback}. Cinematic film still, detailed lighting, no text overlays.`
            : `Scene ${index + 1} cinematic keyframe, atmospheric, highly detailed.`),
      }
    }),
  }
}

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
  } catch {
    // Dev mode can continue without DB; repository falls back to memory.
  }
}

export async function saveProject(project: StoryProject): Promise<void> {
  const normalized = normalizeStoryProject(project)
  const db = getPoolOrNull()
  if (!hasDb(db)) {
    projectMemory.set(normalized.id, normalized)
    return
  }

  try {
    await db.query(
      `INSERT INTO projects (id, payload, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (id) DO UPDATE SET payload = $2::jsonb, updated_at = NOW()`,
      [normalized.id, JSON.stringify(normalized)],
    )
  } catch {
    projectMemory.set(normalized.id, normalized)
  }
}

export async function getProjectById(projectId: string): Promise<StoryProject | null> {
  const db = getPoolOrNull()
  if (!hasDb(db)) {
    const p = projectMemory.get(projectId)
    return p ? normalizeStoryProject(p) : null
  }

  try {
    const result = await db.query<{ payload: StoryProject }>('SELECT payload FROM projects WHERE id = $1', [projectId])
    if (!result.rows[0]) return null
    return normalizeStoryProject(result.rows[0].payload)
  } catch {
    const p = projectMemory.get(projectId)
    return p ? normalizeStoryProject(p) : null
  }
}

