import OpenAI from 'openai'
import { env } from '../config/env'
import type { GenerateResponse } from '../types/generation'

export async function generateWithOpenAI(prompt: string): Promise<GenerateResponse> {
  try {
    const client = new OpenAI({ apiKey: env.openAiApiKey })

    const response = await client.responses.create({
      model: env.openAiModel,
      input: prompt,
    })

    return {
      ok: true,
      provider: 'openai',
      status: 200,
      message: 'OpenAI generation succeeded.',
      details: response.output_text || 'No text output returned.',
      model: response.model || env.openAiModel,
    }
  } catch (error) {
    throw error
  }
}
