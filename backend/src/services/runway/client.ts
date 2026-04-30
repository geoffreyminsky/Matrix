import RunwayML from '@runwayml/sdk'
import { env } from '../../config/env'

export function createRunwayClient(apiKey?: string): RunwayML {
  const key = (apiKey || env.runwayApiKey || '').trim()
  if (!key) {
    throw new Error('RUNWAY_API_KEY is not configured on the server.')
  }
  return new RunwayML({ apiKey: key, runwayVersion: '2024-11-06' })
}

