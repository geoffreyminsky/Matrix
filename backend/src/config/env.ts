import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })
dotenv.config()

function readNumber(value: string | undefined, fallback: number): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

export const env = {
  port: readNumber(process.env.PORT, 8787),
  openAiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  openAiApiKey: (process.env.OPENAI_API_KEY || '').trim(),
  runwayModel: (process.env.RUNWAY_MODEL || 'gen4_image').trim(),
  runwayVideoModel: (process.env.RUNWAY_VIDEO_MODEL || 'gen4.5').trim(),
  runwayApiKey: (process.env.RUNWAY_API_KEY || '').trim(),
  databaseUrl: (process.env.DATABASE_URL || '').trim(),
  cloudinaryCloudName: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
  cloudinaryUploadPreset: (process.env.CLOUDINARY_UPLOAD_PRESET || '').trim(),
  cloudinaryFolder: (process.env.CLOUDINARY_FOLDER || 'matrix').trim(),
  defaultJobDelayMs: readNumber(process.env.JOB_WORKER_DELAY_MS, 800),
  maxRequestsPerMinute: readNumber(process.env.MAX_REQUESTS_PER_MINUTE, 120),
}
