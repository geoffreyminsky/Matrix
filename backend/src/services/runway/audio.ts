export type RunwayAudioInput = {
  promptText: string
  voiceId?: string
}

export async function generateAudioWithRunway(_input: RunwayAudioInput): Promise<string> {
  throw new Error('Runway audio generation is not implemented yet.')
}

