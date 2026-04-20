import { useEffect } from 'react'
import { useGlobalContextToCreateFilm } from '../context/createFilm'
import {
  createProject,
  createRemixJob,
  createVideoOutputJob,
  getJob,
  mapBackgrounds,
  mapCharacters,
  mapExpressions,
  requestPresign,
  saveStory,
  splitScenes,
  uploadFileWithProgress,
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

const MAX_ASSETS = 20

export function useCreateFilm() {
  const { state, updateState, setProjectFromApi } = useGlobalContextToCreateFilm()

  useEffect(() => {
    if (state.projectId) return
    createProject('Create Your Film')
      .then((project) => setProjectFromApi(project))
      .catch((error) =>
        updateState({
          status: {
            kind: 'error',
            message: error instanceof Error ? error.message : 'Failed to initialize project.',
          },
        }),
      )
  }, [setProjectFromApi, state.projectId, updateState])

  async function runAction<T>(work: () => Promise<T>, successMessage: string): Promise<T | null> {
    updateState({ status: { kind: 'working', message: 'Working...' } })
    try {
      const result = await work()
      updateState({ status: { kind: 'success', message: successMessage } })
      return result
    } catch (error) {
      updateState({
        status: {
          kind: 'error',
          message: error instanceof Error ? error.message : 'Unexpected request error.',
        },
      })
      return null
    }
  }

  function ensureProjectId(): string {
    if (!state.projectId) {
      throw new Error('Project is still loading. Please wait a moment.')
    }
    return state.projectId
  }

  function setActiveTab(activeTab: CreateFilmTabId) {
    updateState({ activeTab })
  }

  function updateStory(story: string) {
    updateState({ story })
  }

  async function saveStoryDraft() {
    if (state.story.trim().length < 50) {
      updateState({
        status: { kind: 'error', message: 'Story must be at least 50 characters.' },
      })
      return
    }
    const projectId = ensureProjectId()
    const project = await runAction(() => saveStory(projectId, state.story), 'Story saved.')
    if (project) setProjectFromApi(project)
  }

  async function extractCharactersAndScenes() {
    const projectId = ensureProjectId()
    const project = await runAction(() => splitScenes(projectId), 'Characters and scenes extracted.')
    if (project) setProjectFromApi(project)
  }

  function updateCharacter(characterId: string, patch: Partial<FrontendCharacter>) {
    const characters = state.characters.map((character) =>
      character.id === characterId ? { ...character, ...patch } : character,
    )
    updateState({ characters })
  }

  async function saveCharacterMapping() {
    const projectId = ensureProjectId()
    const project = await runAction(() => mapCharacters(projectId, state.characters), 'Character mapping saved.')
    if (project) setProjectFromApi(project)
  }

  async function saveBackgroundMapping(backgrounds: FrontendBackgroundMapping[]) {
    const projectId = ensureProjectId()
    const project = await runAction(() => mapBackgrounds(projectId, backgrounds), 'Background mapping saved.')
    if (project) setProjectFromApi(project)
  }

  async function saveExpressionMapping(expressions: FrontendExpressionMapping[]) {
    const projectId = ensureProjectId()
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

    const projectId = ensureProjectId()
    const assetUrls: string[] = []
    for (const file of files) {
      const presign = await requestPresign(projectId, flow, file)
      await uploadFileWithProgress(presign.uploadUrl, file, (pct) => {
        updateState({
          uploadProgressByFile: {
            ...state.uploadProgressByFile,
            [file.name]: pct,
          },
        })
      })
      assetUrls.push(presign.assetUrl)
    }
    return assetUrls
  }

  async function createRemix(remixForm: RemixForm, files: File[]) {
    const assets = await uploadAssets('remix', files, 2)
    const projectId = ensureProjectId()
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
    const projectId = ensureProjectId()
    const jobId = await runAction(
      () => createVideoOutputJob(projectId, { ...outputForm, assets }),
      'Video output job started. Polling status...',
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
                message: `Job completed${job.outputUrl ? `: ${job.outputUrl}` : '.'}`,
              },
            })
          } else if (job.status === 'failed') {
            updateState({
              status: { kind: 'error', message: job.error || 'Job failed.' },
            })
          } else {
            updateState({
              status: { kind: 'working', message: `Job status: ${job.status}` },
            })
          }
        })
        .catch(() => {
          updateState({
            status: { kind: 'error', message: 'Unable to poll job status.' },
          })
        })
    }, 3000)

    return () => window.clearInterval(timer)
  }, [state.remixJobId, state.videoOutputJobId, updateState])

  return {
    state,
    setActiveTab,
    updateStory,
    saveStoryDraft,
    extractCharactersAndScenes,
    updateCharacter,
    saveCharacterMapping,
    saveBackgroundMapping,
    saveExpressionMapping,
    uploadAssets,
    createRemix,
    createVideoOutput,
  }
}

export type CreateFilmStudioController = ReturnType<typeof useCreateFilm>
