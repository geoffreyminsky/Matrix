import type { Request } from 'express'
import { env } from '../config/env'
import type { GenerateRequestBody } from '../types/generation'

export function readPrompt(req: Request<unknown, unknown, GenerateRequestBody>): string | null {
  const prompt = req.body?.prompt
  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) return null
  return prompt.trim()
}

export function readApiKey(req: Request<unknown, unknown, GenerateRequestBody>): string | null {
  const apiKey = req.body?.apiKey
  if (!apiKey || typeof apiKey !== 'string' || !apiKey.trim()) return null
  return apiKey.trim()
}

export function readRunwayApiKey(req: Request<unknown, unknown, GenerateRequestBody>): string | null {
  const bodyApiKey = typeof req.body?.apiKey === 'string' ? req.body.apiKey.trim() : ''
  const key = bodyApiKey || env.runwayApiKey
  return key || null
}

export function readReferenceImages(req: Request<unknown, unknown, GenerateRequestBody>) {
  if (!Array.isArray(req.body?.referenceImages)) return []

  return req.body.referenceImages
    .filter((image) => typeof image?.uri === 'string' && image.uri.trim())
    .map((image) => {
      const output: { uri: string; tag?: string } = { uri: image.uri!.trim() }
      if (typeof image.tag === 'string' && image.tag.trim()) output.tag = image.tag.trim()
      return output
    })
}
