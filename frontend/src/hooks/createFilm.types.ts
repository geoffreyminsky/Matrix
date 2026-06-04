export type SupportedLanguage = 'english' | 'hindi' | 'arabic' | 'french' | 'portuguese' | 'korean'

export type CreateFilmTabId = 'story' | 'scene' | 'character' | 'background' | 'expression' | 'remix' | 'output'

export type FrontendScene = {
  id: string
  title: string
  summary: string
  imagePrompt: string
  location: string
  timeOfDay: string
  characters: string[]
  cameraDirection: string
  imageUrl?: string
}

export type FrontendCharacter = {
  id: string
  name: string
  role: string
  description: string
  visualStyle: string
  voiceProfile: string
  language: SupportedLanguage
  lipSync: boolean
  assets: string[]
}

export type FrontendBackgroundMapping = {
  id: string
  includeCharacter: boolean
  description: string
  assets: string[]
}

export type FrontendExpressionMapping = {
  id: string
  characterId: string
  title: string
  dialogue: string
  assets: string[]
}

export type FrontendProject = {
  id: string
  title: string
  story: string
  characters: FrontendCharacter[]
  scenes: FrontendScene[]
  backgrounds: FrontendBackgroundMapping[]
  expressions: FrontendExpressionMapping[]
}

export type CreateFilmApiStatus = {
  kind: 'idle' | 'working' | 'success' | 'error'
  message: string
  outputUrl?: string
}

