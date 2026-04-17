import type { Provider } from '../types/generation'
import { getPool } from './pool'

type SaveLogInput = {
  provider: Provider
  prompt: string
  ok: boolean
  message: string
  status: number
}

/**
 * Optional persistence for generation telemetry.
 * Expected table:
 * CREATE TABLE generation_logs (
 *   id BIGSERIAL PRIMARY KEY,
 *   provider TEXT NOT NULL,
 *   prompt TEXT NOT NULL,
 *   ok BOOLEAN NOT NULL,
 *   message TEXT NOT NULL,
 *   status INTEGER NOT NULL,
 *   created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
 * );
 */
export async function saveGenerationLog(input: SaveLogInput): Promise<void> {
  try {
    const db = getPool()
    await db.query(
      'INSERT INTO generation_logs (provider, prompt, ok, message, status) VALUES ($1, $2, $3, $4, $5)',
      [input.provider, input.prompt, input.ok, input.message, input.status],
    )
  } catch {
    // Do not block API responses if log table is missing.
  }
}
