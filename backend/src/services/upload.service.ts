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
  uploadMethod: 'POST'
  formFields: Record<string, string>
  assetUrl: string
  assetKey: string
  expiresInSeconds: number
} {
  if (!env.cloudinaryCloudName || !env.cloudinaryUploadPreset) {
    throw new Error('CLOUDINARY_CLOUD_NAME and CLOUDINARY_UPLOAD_PRESET are required.')
  }

  const extension = input.fileName.includes('.') ? input.fileName.slice(input.fileName.lastIndexOf('.')) : ''
  const baseName = sanitizeSegment(input.fileName.replace(extension, ''))
  const key = `projects/${sanitizeSegment(input.projectId)}/${sanitizeSegment(input.flow)}/${createId(baseName)}`
  const folder = `${sanitizeSegment(env.cloudinaryFolder)}/${sanitizeSegment(input.projectId)}/${sanitizeSegment(input.flow)}`
  const uploadUrl = `https://api.cloudinary.com/v1_1/${env.cloudinaryCloudName}/auto/upload`
  const assetUrl = `https://res.cloudinary.com/${env.cloudinaryCloudName}/`

  return {
    uploadUrl,
    uploadMethod: 'POST',
    formFields: {
      upload_preset: env.cloudinaryUploadPreset,
      folder,
      public_id: key,
      resource_type: 'auto',
      tags: `project:${input.projectId},flow:${input.flow},content:${input.contentType || 'unknown'}`,
    },
    assetUrl,
    assetKey: key,
    expiresInSeconds: 900,
  }
}

