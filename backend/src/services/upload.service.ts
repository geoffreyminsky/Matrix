import cloudinary from '../utils/cloudinary'
import { createId } from '../utils/id'

type UploadInput = {
  projectId: string
  flow: string
  filePath: string
  originalName: string
}

function sanitizeSegment(value: string): string {
  return value.replace(/[^a-zA-Z0-9._-]/g, '_')
}

export async function uploadToCloudinary(input: UploadInput): Promise<{
  assetUrl: string
  assetKey: string
}> {
  const extension = input.originalName.includes('.')
    ? input.originalName.slice(input.originalName.lastIndexOf('.'))
    : ''
  const baseName = sanitizeSegment(input.originalName.replace(extension, ''))
  const key = `projects/${sanitizeSegment(input.projectId)}/${sanitizeSegment(input.flow)}/${createId(baseName)}`
  const folder = `matrix/${sanitizeSegment(input.projectId)}/${sanitizeSegment(input.flow)}`

  const uploaded = await cloudinary.uploader.upload(input.filePath, {
    folder,
    public_id: key,
    resource_type: 'auto',
    use_filename: false,
    unique_filename: false,
  })

  return { assetUrl: uploaded.secure_url, assetKey: uploaded.public_id }
}

