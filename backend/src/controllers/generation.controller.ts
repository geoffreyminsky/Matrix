import type { Request, Response } from 'express'
import { saveGenerationLog } from '../db/generationLog.repository'
import { env } from '../config/env'
import { generateWithOpenAI } from '../services/openai.service'
import { generateWithRunway } from '../services/runway.service'
import type { GenerateRequestBody } from '../types/generation'
import { readPrompt, readReferenceImages, readRunwayApiKey } from '../validators/generation.validator'

export async function generateOpenAIHandler(
  req: Request<unknown, unknown, GenerateRequestBody>,
  res: Response,
) {
  const prompt = readPrompt(req)

  if (!env.openAiApiKey) {
    return res.status(500).json({ ok: false, message: 'OPENAI_API_KEY is not configured on the server.' })
  }
  if (!prompt) {
    return res.status(400).json({ ok: false, message: 'Please provide a non-empty prompt.' })
  }

  const result = await generateWithOpenAI(prompt)
  await saveGenerationLog({
    provider: 'openai',
    prompt,
    ok: result.ok,
    message: result.message,
    status: result.status,
  })

  return res.status(result.status).json(result)
}

export async function generateRunwayHandler(
  req: Request<unknown, unknown, GenerateRequestBody>,
  res: Response,
) {
  const apiKey = readRunwayApiKey(req)
  const prompt = readPrompt(req)
  const referenceImages = readReferenceImages(req)

  if (!apiKey) {
    return res.status(400).json({
      ok: false,
      message: 'Missing Runway API key. Set RUNWAY_API_KEY (or send apiKey in request body).',
    })
  }
  if (!prompt) {
    return res.status(400).json({ ok: false, message: 'Please provide a non-empty prompt.' })
  }

  const result = await generateWithRunway(apiKey, prompt, referenceImages)
  await saveGenerationLog({
    provider: 'runway',
    prompt,
    ok: result.ok,
    message: result.message,
    status: result.status,
  })

  return res.status(result.status).json(result)
}
