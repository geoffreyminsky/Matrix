export type SupportedLanguage = 'english' | 'hindi' | 'arabic' | 'french' | 'portuguese' | 'korean'

export type AssetKind = 'image' | 'video'

export type SceneVideoStatus = 'pending' | 'generating' | 'ready' | 'failed'

export type ScenePlan = {
  id: string
  title: string
  summary: string
  /** Rich visual prompt for a single keyframe / scene image (OpenAI-generated). */
  imagePrompt: string
  location: string
  timeOfDay: string
  characters: string[]
  cameraDirection: string
  /** Runway-generated keyframe image URL for this scene, when produced. */
  imageUrl?: string
  /** Runway-generated video clip URL (~10s each). */
  videoUrl?: string
  durationSeconds?: number
  videoStatus?: SceneVideoStatus
  videoError?: string
}

export type FilmAssemblyState = {
  status: 'idle' | 'generating_scenes' | 'assembling' | 'completed' | 'failed'
  completedScenes: number
  totalScenes: number
  finalFilmUrl?: string
  totalDurationSeconds?: number
  error?: string
  startedAt?: string
  updatedAt?: string
}

export type CharacterProfile = {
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

export type BackgroundMapping = {
  id: string
  includeCharacter: boolean
  description: string
  assets: string[]
}

export type ExpressionMapping = {
  id: string
  characterId: string
  title: string
  dialogue: string
  assets: string[]
}

export type RemixConfig = {
  prompt: string
  age: string
  tone: string
  accent: string
  language: SupportedLanguage
  lipSync: boolean
  assets: string[]
}

export type VideoOutputConfig = {
  prompt: string
  durationSeconds: number
  style: string
  voiceProfile: string
  language: SupportedLanguage
  lipSync: boolean
  assets: string[]
}

export type StoryProject = {
  id: string
  title: string
  story: string
  characters: CharacterProfile[]
  scenes: ScenePlan[]
  backgrounds: BackgroundMapping[]
  expressions: ExpressionMapping[]
  remix: RemixConfig | null
  videoOutput: VideoOutputConfig | null
  filmAssembly: FilmAssemblyState | null
  createdAt: string
  updatedAt: string
}

