export type Provider = 'openai' | 'runway'

export type GenerateRequestBody = {
  apiKey?: string
  prompt?: string
  referenceImages?: Array<{ uri?: string; tag?: string }>
}

export type GenerateResponse = {
  ok: boolean
  provider: Provider
  status: number
  message: string
  details?: string
  /** First HTTP(S) / usable media URL extracted from task output, when present. */
  outputUrl?: string
  model?: string
  taskId?: string
  taskStatus?: string
}
