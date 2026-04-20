import type { Request } from 'express'
import type { BackgroundMapping, ExpressionMapping, RemixConfig, SupportedLanguage, VideoOutputConfig } from '../types/studio'

const SUPPORTED_LANGUAGES: SupportedLanguage[] = ['english', 'hindi', 'arabic', 'french', 'portuguese', 'korean']

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((entry): entry is string => typeof entry === 'string').map((entry) => entry.trim()).filter(Boolean)
}

export function readProjectTitle(req: Request): string {
  const title = asString(req.body?.title)
  return title || 'Untitled Project'
}

export function readStory(req: Request): string {
  return asString(req.body?.story)
}

export function readLanguage(value: unknown, fallback: SupportedLanguage = 'english'): SupportedLanguage {
  const candidate = asString(value).toLowerCase() as SupportedLanguage
  return SUPPORTED_LANGUAGES.includes(candidate) ? candidate : fallback
}

export function readCharacterMappings(req: Request): Array<{
  id: string
  voiceProfile: string
  language: SupportedLanguage
  lipSync: boolean
  assets: string[]
}> {
  if (!Array.isArray(req.body?.characters)) return []

  return req.body.characters
    .map((entry: unknown) => {
      const e = entry as Record<string, unknown>
      return {
        id: asString(e?.id),
        voiceProfile: asString(e?.voiceProfile) || 'neutral',
        language: readLanguage(e?.language),
        lipSync: Boolean(e?.lipSync),
        assets: asStringArray(e?.assets).slice(0, 20),
      }
    })
    .filter((item) => item.id)
}

export function readBackgroundMappings(req: Request): BackgroundMapping[] {
  if (!Array.isArray(req.body?.backgrounds)) return []
  return req.body.backgrounds.map((entry: unknown, index: number) => {
    const e = entry as Record<string, unknown>
    return {
      id: asString(e?.id) || `background_${index + 1}`,
      includeCharacter: Boolean(e?.includeCharacter),
      description: asString(e?.description),
      assets: asStringArray(e?.assets).slice(0, 20),
    }
  })
}

export function readExpressionMappings(req: Request): ExpressionMapping[] {
  if (!Array.isArray(req.body?.expressions)) return []
  return req.body.expressions.map((entry: unknown, index: number) => {
    const e = entry as Record<string, unknown>
    return {
      id: asString(e?.id) || `expression_${index + 1}`,
      characterId: asString(e?.characterId),
      title: asString(e?.title),
      dialogue: asString(e?.dialogue),
      assets: asStringArray(e?.assets).slice(0, 20),
    }
  })
}

export function readRemixConfig(req: Request): RemixConfig {
  return {
    prompt: asString(req.body?.prompt),
    age: asString(req.body?.age) || 'adult',
    tone: asString(req.body?.tone) || 'neutral',
    accent: asString(req.body?.accent) || 'neutral',
    language: readLanguage(req.body?.language),
    lipSync: Boolean(req.body?.lipSync),
    assets: asStringArray(req.body?.assets).slice(0, 20),
  }
}

export function readVideoOutputConfig(req: Request): VideoOutputConfig {
  const durationRaw = Number(req.body?.durationSeconds)
  return {
    prompt: asString(req.body?.prompt),
    durationSeconds: Number.isFinite(durationRaw) && durationRaw > 0 ? durationRaw : 8,
    style: asString(req.body?.style) || 'cinematic',
    voiceProfile: asString(req.body?.voiceProfile) || 'neutral',
    language: readLanguage(req.body?.language),
    lipSync: Boolean(req.body?.lipSync),
    assets: asStringArray(req.body?.assets).slice(0, 20),
  }
}

export function readPresignPayload(req: Request): {
  projectId: string
  flow: string
  fileName: string
  contentType: string
} {
  return {
    projectId: asString(req.body?.projectId),
    flow: asString(req.body?.flow) || 'misc',
    fileName: asString(req.body?.fileName),
    contentType: asString(req.body?.contentType) || 'application/octet-stream',
  }
}

