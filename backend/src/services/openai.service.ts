import { env } from '../config/env'
import type { GenerateResponse } from '../types/generation'
import { requestWithTimeout } from '../utils/http'
import { sanitizeErrorMessage } from '../utils/sanitize'

export async function generateWithOpenAI(apiKey: string, prompt: string): Promise<GenerateResponse> {
  try {
    const response = await requestWithTimeout('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ model: env.openAiModel, input: prompt }),
    })

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
      return {
        ok: false,
        provider: 'openai',
        status: response.status,
        message:
          data?.error?.message ||
          sanitizeErrorMessage(response.statusText, 'OpenAI generation failed.'),
      }
    }

    const outputText = typeof data?.output_text === 'string' ? data.output_text : ''

    return {
      ok: true,
      provider: 'openai',
      status: response.status,
      message: 'OpenAI generation succeeded.',
      details: outputText || 'No text output returned.',
      model: data?.model || env.openAiModel,
    }
  } catch (error) {
    return {
      ok: false,
      provider: 'openai',
      status: 500,
      message: sanitizeErrorMessage(
        error instanceof Error ? error.message : '',
        'Unable to reach OpenAI right now.',
      ),
    }
  }
}
