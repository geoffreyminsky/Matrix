import { env } from '../config/env'
import { createId } from '../utils/id'

type PresignInput = {
  projectId: string
  flow: string
  fileName: string
  contentType: string
}

function sanitizeSegment(value: string): string {
  return value.replace(/[^a-zA-Z0-9._-]/g, '_')
}

export function createPresignedUpload(input: PresignInput): {
  uploadUrl: string
  assetUrl: string
  assetKey: string
  expiresInSeconds: number
} {
  if (!env.s3PublicBaseUrl) {
    throw new Error('S3_PUBLIC_BASE_URL is required for presigned upload flow.')
  }

  const extension = input.fileName.includes('.') ? input.fileName.slice(input.fileName.lastIndexOf('.')) : ''
  const baseName = sanitizeSegment(input.fileName.replace(extension, ''))
  const key = `projects/${sanitizeSegment(input.projectId)}/${sanitizeSegment(input.flow)}/${createId(baseName)}${extension}`
  const assetUrl = `${env.s3PublicBaseUrl.replace(/\/$/, '')}/${key}`

  return {
    uploadUrl: assetUrl,
    assetUrl,
    assetKey: key,
    expiresInSeconds: 900,
  }
}

