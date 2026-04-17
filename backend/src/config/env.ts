import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })
dotenv.config()

function readNumber(value: string | undefined, fallback: number): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

export const env = {
  port: readNumber(process.env.PORT, 8787),
  openAiModel: process.env.OPENAI_MODEL || 'gpt-5.4',
  openAiApiKey: (process.env.OPENAI_API_KEY || process.env.VITE_OPENAI_API_KEY || '').trim(),
  runwayModel: process.env.RUNWAY_MODEL || 'gen4_image',
  runwayApiKey: (process.env.RUNWAY_API_KEY || process.env.VITE_RUNWAY_API_KEY || '').trim(),
  databaseUrl: (process.env.DATABASE_URL || '').trim(),
}
