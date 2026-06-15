import { useEffect, useRef } from 'react'
import { useGlobalContextToCreateFilm } from '../context/createFilm'
import {
  createProject,
  generateRemix,
  generateVideoOutput,
  generateSceneImage,
  generateSceneVideo,
  getProject,
  mapBackgrounds,
  mapCharacters,
  mapExpressions,
  saveStory,
  splitScenes,
  startFilmBuild,
  uploadMediaAsset,
} from './createFilm.api'
import type {
  CreateFilmTabId,
  FrontendBackgroundMapping,
  FrontendCharacter,
  FrontendExpressionMapping,
  SupportedLanguage,
} from './createFilm.types'

type RemixForm = {
  prompt: string
  age: string
  tone: string
  accent: string
  language: SupportedLanguage
  lipSync: boolean
}

type VideoOutputForm = {
  prompt: string
  durationSeconds: number
  style: string
  voiceProfile: string
  language: SupportedLanguage
  lipSync: boolean
}

type QuickVideoOutputForm = {
  prompt: string
  assets: string[]
  durationSeconds?: number
  style?: string
  voiceProfile?: string
  language?: SupportedLanguage
  lipSync?: boolean
}

const MAX_ASSETS = 20

export function useCreateFilm() {
  const { state, updateState, setProjectFromApi } = useGlobalContextToCreateFilm()
  const projectInitPromiseRef = useRef<Promise<string> | null>(null)

  async function ensureProjectId(): Promise<string> {
    if (state.projectId) {
      return state.projectId
    }
    if (projectInitPromiseRef.current) {
      return projectInitPromiseRef.current
    }

    const pending = createProject(state.title.trim() || 'Create Your Film')
      .then((project) => {
        setProjectFromApi(project)
        return project.id
      })
      .catch((error) => {
        updateState({
          status: {
            kind: 'error',
            message: error instanceof Error ? error.message : 'Failed to initialize project.',
          },
        })
        throw error
      })
      .finally(() => {
        projectInitPromiseRef.current = null
      })

    projectInitPromiseRef.current = pending
    return pending
  }

  async function runAction<T>(work: () => Promise<T>, successMessage: string): Promise<T | null> {
    updateState({ status: { kind: 'working', message: 'Working...', outputUrl: undefined } })
    try {
      const result = await work()
      updateState({ status: { kind: 'success', message: successMessage, outputUrl: undefined } })
      return result
    } catch (error) {
      updateState({
        status: {
          kind: 'error',
          message: error instanceof Error ? error.message : 'Unexpected request error.',
          outputUrl: undefined,
        },
      })
      return null
    }
  }

  async function runGeneration(
    work: () => Promise<string>,
    successMessage: string,
  ): Promise<string | null> {
    updateState({ status: { kind: 'working', message: 'Generating video...', outputUrl: undefined } })
    try {
      const outputUrl = await work()
      updateState({ status: { kind: 'success', message: successMessage, outputUrl } })
      return outputUrl
    } catch (error) {
      updateState({
        status: {
          kind: 'error',
          message: error instanceof Error ? error.message : 'Unexpected request error.',
          outputUrl: undefined,
        },
      })
      return null
    }
  }

  function setActiveTab(activeTab: CreateFilmTabId) {
    updateState({ activeTab })
  }

  function updateTitle(title: string) {
    updateState({ title })
  }

  function updateStory(story: string) {
    updateState({ story })
  }

  function createNewFilm() {
    projectInitPromiseRef.current = null
    updateState({
      projectId: null,
      title: '',
      story: '',
      characters: [],
      scenes: [],
      backgrounds: [],
      expressions: [],
      filmAssembly: null,
      activeTab: 'story',
      uploadProgressByFile: {},
      status: { kind: 'idle', message: 'Ready' },
    })
  }

  // useEffect(() => {
  //   if (state.projectId) return
  //   void ensureProjectId()
  // }, [state.projectId])

  async function saveStoryDraft() {
    if (!state.title.trim()) {
      updateState({
        status: { kind: 'error', message: 'Please enter a story title first.', outputUrl: undefined },
      })
      return
    }
    if (state.story.trim().length < 50) {
      updateState({
        status: { kind: 'error', message: 'Story must be at least 50 characters.', outputUrl: undefined },
      })
      return
    }
    const projectId = await ensureProjectId()
    const project = await runAction(() => saveStory(projectId, state.title, state.story), 'Story saved.')
    if (project) setProjectFromApi(project)
  }

  async function extractCharactersAndScenes() {
    if (!state.title.trim()) {
      updateState({
        status: { kind: 'error', message: 'Please enter a story title first.', outputUrl: undefined },
      })
      return
    }
    if (state.story.trim().length < 50) {
      updateState({
        status: { kind: 'error', message: 'Story must be at least 50 characters.', outputUrl: undefined },
      })
      return
    }

    const projectId = await ensureProjectId()
    const savedProject = await runAction(() => saveStory(projectId, state.title, state.story), 'Story saved.')
    if (savedProject) setProjectFromApi(savedProject)

    const result = await runAction(async () => splitScenes(projectId), 'Characters and scenes extracted.')
    if (result) {
      setProjectFromApi(result.project)
      const runtimeHint =
        result.estimatedMinutes != null
          ? ` ~${result.estimatedMinutes} min film (${result.project.scenes.length} scenes).`
          : ''
      updateState({
        activeTab: 'character',
        status: {
          kind: 'success',
          message: `Characters and scenes extracted.${runtimeHint}`,
          outputUrl: undefined,
        },
      })
    }
  }

  async function generateSceneVideoClip(sceneId: string) {
    const projectId = await ensureProjectId()
    const project = await runAction(
      () => generateSceneVideo(projectId, sceneId),
      'Scene video clip generated.',
    )
    if (project) setProjectFromApi(project)
  }

  async function buildFullFilm() {
    const projectId = await ensureProjectId()
    if (state.scenes.length < 60) {
      updateState({
        status: {
          kind: 'error',
          message: `Need at least 60 scenes for a 10+ minute film. Currently ${state.scenes.length}. Use a longer story and re-extract.`,
          outputUrl: undefined,
        },
      })
      return
    }

    updateState({ status: { kind: 'working', message: 'Starting full film build...', outputUrl: undefined } })
    try {
      const started = await startFilmBuild(projectId)
      updateState({
        filmAssembly: {
          status: 'generating_scenes',
          completedScenes: 0,
          totalScenes: started.sceneCount,
        },
        status: {
          kind: 'working',
          message: `Building ~${started.estimatedMinutes} min film (${started.sceneCount} scenes). This runs in the background…`,
          outputUrl: undefined,
        },
      })
    } catch (error) {
      updateState({
        status: {
          kind: 'error',
          message: error instanceof Error ? error.message : 'Failed to start film build.',
          outputUrl: undefined,
        },
      })
    }
  }

  useEffect(() => {
    const assembly = state.filmAssembly
    if (!state.projectId || !assembly) return
    if (assembly.status !== 'generating_scenes' && assembly.status !== 'assembling') return

    const timer = window.setInterval(() => {
      getProject(state.projectId!)
        .then((project) => {
          setProjectFromApi(project)
          const next = project.filmAssembly
          if (!next) return

          if (next.status === 'completed' && next.finalFilmUrl) {
            const minutes = next.totalDurationSeconds
              ? Math.round((next.totalDurationSeconds / 60) * 10) / 10
              : undefined
            updateState({
              status: {
                kind: 'success',
                message: minutes
                  ? `Full film ready (~${minutes} min, ${next.totalScenes} scenes).`
                  : 'Full film ready.',
                outputUrl: next.finalFilmUrl,
              },
            })
          } else if (next.status === 'failed') {
            updateState({
              status: {
                kind: 'error',
                message: next.error || 'Film build failed.',
                outputUrl: undefined,
              },
            })
          } else {
            const phase = next.status === 'assembling' ? 'Assembling final film' : 'Generating scene clips'
            updateState({
              status: {
                kind: 'working',
                message: `${phase}: ${next.completedScenes}/${next.totalScenes} scenes…`,
                outputUrl: undefined,
              },
            })
          }
        })
        .catch(() => {
          // Keep polling; transient network errors are expected during long builds.
        })
    }, 5000)

    return () => window.clearInterval(timer)
  }, [state.projectId, state.filmAssembly?.status, setProjectFromApi, updateState])

  async function generateSceneKeyframe(sceneId: string) {
    const projectId = await ensureProjectId()
    const project = await runAction(
      () => generateSceneImage(projectId, sceneId),
      'Scene keyframe generated.',
    )
    if (project) setProjectFromApi(project)
  }

  function updateCharacter(characterId: string, patch: Partial<FrontendCharacter>) {
    const characters = state.characters.map((character) =>
      character.id === characterId ? { ...character, ...patch } : character,
    )
    updateState({ characters })
  }

  async function saveCharacterMapping(charactersInput: FrontendCharacter[] = state.characters) {
    const projectId = await ensureProjectId()
    const project = await runAction(() => mapCharacters(projectId, charactersInput), 'Character mapping saved.')
    if (project) setProjectFromApi(project)
  }

  async function saveBackgroundMapping(backgrounds: FrontendBackgroundMapping[]) {
    const projectId = await ensureProjectId()
    const project = await runAction(() => mapBackgrounds(projectId, backgrounds), 'Background mapping saved.')
    if (project) setProjectFromApi(project)
  }

  async function saveExpressionMapping(expressions: FrontendExpressionMapping[]) {
    const projectId = await ensureProjectId()
    const project = await runAction(() => mapExpressions(projectId, expressions), 'Expression mapping saved.')
    if (project) setProjectFromApi(project)
  }

  async function uploadAssets(flow: string, files: File[], minFiles: number): Promise<string[]> {
    if (files.length < minFiles) {
      throw new Error(`Please choose at least ${minFiles} file(s).`)
    }
    if (files.length > MAX_ASSETS) {
      throw new Error(`You can upload up to ${MAX_ASSETS} files.`)
    }

    const projectId = await ensureProjectId()
    const assetUrls: string[] = []
    for (const file of files) {
      const uploadedUrl = await uploadMediaAsset(projectId, flow, file, (pct) => {
        updateState({
          uploadProgressByFile: {
            ...state.uploadProgressByFile,
            [file.name]: pct,
          },
        })
      })
      updateState({
        uploadProgressByFile: {
          ...state.uploadProgressByFile,
          [file.name]: 100,
        },
      })
      if (!uploadedUrl) {
        throw new Error(`Upload failed for ${file.name}.`)
      }
      assetUrls.push(uploadedUrl)
    }
    return assetUrls
  }

  async function createRemix(remixForm: RemixForm, files: File[]) {
    const assets = await uploadAssets('remix', files, 2)
    const projectId = await ensureProjectId()
    await runGeneration(
      () => generateRemix(projectId, { ...remixForm, assets }),
      'Remix video generated.',
    )
  }

  async function createVideoOutput(outputForm: VideoOutputForm, files: File[]) {
    const assets = await uploadAssets('video-output', files, 1)
    const projectId = await ensureProjectId()
    await runGeneration(
      () => generateVideoOutput(projectId, { ...outputForm, assets }),
      'Video output generated.',
    )
  }

  async function createVideoOutputFromAssets(input: QuickVideoOutputForm) {
    if (!input.prompt.trim()) {
      updateState({
        status: { kind: 'error', message: 'Generation description is required.', outputUrl: undefined },
      })
      return
    }
    if (!input.assets.length) {
      updateState({
        status: { kind: 'error', message: 'Upload at least one asset first.', outputUrl: undefined },
      })
      return
    }

    const projectId = await ensureProjectId()
    const payload = {
      prompt: input.prompt,
      durationSeconds: input.durationSeconds ?? 8,
      style: input.style ?? 'cinematic',
      voiceProfile: input.voiceProfile ?? 'neutral',
      language: input.language ?? 'english',
      lipSync: input.lipSync ?? false,
      assets: input.assets,
    }

    await runGeneration(
      () => generateVideoOutput(projectId, payload),
      'Video generated.',
    )
  }

  return {
    state,
    isProjectReady: Boolean(state.projectId),
    setActiveTab,
    createNewFilm,
    updateTitle,
    updateStory,
    saveStoryDraft,
    extractCharactersAndScenes,
    generateSceneKeyframe,
    generateSceneVideoClip,
    buildFullFilm,
    updateCharacter,
    saveCharacterMapping,
    saveBackgroundMapping,
    saveExpressionMapping,
    uploadAssets,
    createRemix,
    createVideoOutput,
    createVideoOutputFromAssets,
  }
}

export type CreateFilmStudioController = ReturnType<typeof useCreateFilm>
