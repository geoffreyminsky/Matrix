import { useEffect, useRef } from 'react'
import { useGlobalContextToCreateFilm } from '../context/createFilm'
import {
  createProject,
  createRemixJob,
  createVideoOutputJob,
  generateSceneImage,
  getJob,
  mapBackgrounds,
  mapCharacters,
  mapExpressions,
  saveStory,
  splitScenes,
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
      remixJobId: null,
      videoOutputJobId: null,
      activeTab: 'story',
      uploadProgressByFile: {},
      status: { kind: 'working', message: 'Creating a new film project...' },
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

    const project = await runAction(() => splitScenes(projectId), 'Characters and scenes extracted.')
    if (project) {
      setProjectFromApi(project)
      updateState({ activeTab: 'character' })
    }
  }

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
    const jobId = await runAction(
      () => createRemixJob(projectId, { ...remixForm, assets }),
      'Remix job started. Polling status...',
    )
    if (jobId) {
      updateState({ remixJobId: jobId })
    }
  }

  async function createVideoOutput(outputForm: VideoOutputForm, files: File[]) {
    const assets = await uploadAssets('video-output', files, 1)
    const projectId = await ensureProjectId()
    const jobId = await runAction(
      () => createVideoOutputJob(projectId, { ...outputForm, assets }),
      'Video output job started. Polling status...',
    )
    if (jobId) {
      updateState({ videoOutputJobId: jobId })
    }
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

    const jobId = await runAction(
      () => createVideoOutputJob(projectId, payload),
      'Video generation job started. Polling status...',
    )
    if (jobId) {
      updateState({ videoOutputJobId: jobId })
    }
  }

  useEffect(() => {
    const activeJob = state.videoOutputJobId || state.remixJobId
    if (!activeJob) return

    const timer = window.setInterval(() => {
      getJob(activeJob)
        .then((job) => {
          if (job.status === 'completed') {
            updateState({
              status: {
                kind: 'success',
                message: 'Job completed.',
                outputUrl: job.outputUrl || undefined,
              },
            })
          } else if (job.status === 'failed') {
            updateState({
              status: { kind: 'error', message: job.error || 'Job failed.', outputUrl: undefined },
            })
          } else {
            updateState({
              status: { kind: 'working', message: `Job status: ${job.status}`, outputUrl: undefined },
            })
          }
        })
        .catch(() => {
          updateState({
            status: { kind: 'error', message: 'Unable to poll job status.', outputUrl: undefined },
          })
        })
    }, 3000)

    return () => window.clearInterval(timer)
  }, [state.remixJobId, state.videoOutputJobId, updateState])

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
