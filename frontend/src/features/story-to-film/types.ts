export type CharacterProfile = {
  id: string
  name: string
  role: string
  description: string
  visualStyle: string
}

export type ScenePlan = {
  id: string
  title: string
  summary: string
  location: string
  timeOfDay: string
  characters: string[]
  cameraDirection: string
}

export type StoryPlan = {
  title: string
  logline: string
  tone: string
  characters: CharacterProfile[]
  scenes: ScenePlan[]
}

export type GenerationResult = {
  ok: boolean
  provider: string
  status: number
  message: string
  details?: string
  model?: string
}
