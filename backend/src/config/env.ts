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
  openAiApiKey: (process.env.OPENAI_API_KEY || '').trim(),
  runwayModel: process.env.RUNWAY_MODEL || 'gen4_image',
  runwayApiKey: (process.env.RUNWAY_API_KEY || '').trim(),
  databaseUrl: (process.env.DATABASE_URL || '').trim(),
  s3Bucket: (process.env.S3_BUCKET || '').trim(),
  s3Region: (process.env.S3_REGION || '').trim(),
  s3AccessKeyId: (process.env.S3_ACCESS_KEY_ID || '').trim(),
  s3SecretAccessKey: (process.env.S3_SECRET_ACCESS_KEY || '').trim(),
  s3Endpoint: (process.env.S3_ENDPOINT || '').trim(),
  s3PublicBaseUrl: (process.env.S3_PUBLIC_BASE_URL || '').trim(),
  defaultJobDelayMs: readNumber(process.env.JOB_WORKER_DELAY_MS, 800),
  maxRequestsPerMinute: readNumber(process.env.MAX_REQUESTS_PER_MINUTE, 120),
}
