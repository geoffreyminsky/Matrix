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
  model?: string
  taskId?: string
  taskStatus?: string
}
