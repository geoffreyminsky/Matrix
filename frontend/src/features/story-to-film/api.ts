import type { GenerationResult } from './types'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || ''

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error && error.message) return error.message
  return fallback
}

async function postJson<TResponse>(path: string, body: Record<string, unknown>): Promise<TResponse> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  const payload = (await response.json().catch(() => ({}))) as TResponse & {
    message?: string
  }

  if (!response.ok) {
    throw new Error(payload.message || `Request failed (${response.status})`)
  }

  return payload
}

export async function generateStoryPlanFromOpenAI(apiKey: string, prompt: string) {
  try {
    return await postJson<GenerationResult>('/api/generate/openai', { apiKey, prompt })
  } catch (error) {
    throw new Error(getErrorMessage(error, 'OpenAI generation failed.'))
  }
}

export async function generateSceneImageFromRunway(apiKey: string, prompt: string) {
  try {
    return await postJson<GenerationResult>('/api/generate/runway', { apiKey, prompt })
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Runway generation failed.'))
  }
}
