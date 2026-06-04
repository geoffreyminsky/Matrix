import type {
  FrontendBackgroundMapping,
  FrontendCharacter,
  FrontendExpressionMapping,
  FrontendProject,
  SupportedLanguage,
} from './createFilm.types'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || ''

type ApiEnvelope<T> = {
  ok: boolean
  message?: string
} & T

type RemixPayload = {
  prompt: string
  age: string
  tone: string
  accent: string
  language: SupportedLanguage
  lipSync: boolean
  assets: string[]
}

type OutputPayload = {
  prompt: string
  durationSeconds: number
  style: string
  voiceProfile: string
  language: SupportedLanguage
  lipSync: boolean
  assets: string[]
}

async function request<T>(path: string, options: RequestInit): Promise<T> {
  const hasFormDataBody = typeof FormData !== 'undefined' && options.body instanceof FormData
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers: {
      ...(hasFormDataBody ? {} : { 'Content-Type': 'application/json' }),
      ...(options.headers || {}),
    },
  })
  const payload = (await response.json().catch(() => ({}))) as ApiEnvelope<T>
  if (!response.ok || payload.ok === false) {
    throw new Error(payload.message || `Request failed with status ${response.status}.`)
  }
  return payload as T
}

export async function createProject(title: string): Promise<FrontendProject> {
  const data = await request<{ project: FrontendProject }>('/api/v1/projects', {
    method: 'POST',
    body: JSON.stringify({ title }),
  })
  return data.project
}

export async function saveStory(projectId: string, title: string, story: string): Promise<FrontendProject> {
  const data = await request<{ project: FrontendProject }>(`/api/v1/projects/${projectId}/story`, {
    method: 'POST',
    body: JSON.stringify({ title, story }),
  })
  return data.project
}

export async function splitScenes(projectId: string): Promise<FrontendProject> {
  const data = await request<{ project: FrontendProject }>(`/api/v1/projects/${projectId}/story/split-scenes`, {
    method: 'POST',
    body: JSON.stringify({}),
  })
  return data.project
}

export async function generateSceneImage(projectId: string, sceneId: string): Promise<FrontendProject> {
  const data = await request<{ project: FrontendProject }>(
    `/api/v1/projects/${projectId}/scenes/${sceneId}/image`,
    {
      method: 'POST',
      body: JSON.stringify({}),
    },
  )
  return data.project
}

export async function mapCharacters(projectId: string, characters: FrontendCharacter[]): Promise<FrontendProject> {
  const data = await request<{ project: FrontendProject }>(`/api/v1/projects/${projectId}/characters/map`, {
    method: 'POST',
    body: JSON.stringify({ characters }),
  })
  return data.project
}

export async function mapBackgrounds(projectId: string, backgrounds: FrontendBackgroundMapping[]): Promise<FrontendProject> {
  const data = await request<{ project: FrontendProject }>(`/api/v1/projects/${projectId}/backgrounds/map`, {
    method: 'POST',
    body: JSON.stringify({ backgrounds }),
  })
  return data.project
}

export async function mapExpressions(projectId: string, expressions: FrontendExpressionMapping[]): Promise<FrontendProject> {
  const data = await request<{ project: FrontendProject }>(`/api/v1/projects/${projectId}/expressions/map`, {
    method: 'POST',
    body: JSON.stringify({ expressions }),
  })
  return data.project
}

export async function createRemixJob(projectId: string, payload: RemixPayload): Promise<string> {
  const data = await request<{ jobId: string }>(`/api/v1/projects/${projectId}/remix/jobs`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  return data.jobId
}

export async function createVideoOutputJob(projectId: string, payload: OutputPayload): Promise<string> {
  const data = await request<{ jobId: string }>(`/api/v1/projects/${projectId}/video-output/jobs`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  return data.jobId
}

export async function getJob(jobId: string): Promise<{ status: string; outputUrl?: string; error?: string }> {
  const data = await request<{ job: { status: string; outputUrl?: string; error?: string } }>(`/api/v1/jobs/${jobId}`, {
    method: 'GET',
  })
  return data.job
}

export async function uploadMediaAsset(projectId: string, flow: string, file: File, onProgress: (pct: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${apiBaseUrl}/api/v1/uploads/media`)
    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) return
      onProgress(Math.round((event.loaded / event.total) * 100))
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100)
        try {
          const payload = JSON.parse(xhr.responseText) as { assetUrl?: string }
          resolve(payload.assetUrl || '')
        } catch {
          resolve('')
        }
      } else {
        try {
          const payload = JSON.parse(xhr.responseText) as { message?: string }
          reject(new Error(payload.message || `Upload failed with status ${xhr.status}`))
        } catch {
          reject(new Error(`Upload failed with status ${xhr.status}`))
        }
      }
    }
    xhr.onerror = () => reject(new Error('Upload request failed'))
    const formData = new FormData()
    formData.append('projectId', projectId)
    formData.append('flow', flow)
    const fieldName = file.type.startsWith('video/') ? 'video' : 'image'
    formData.append(fieldName, file)
    xhr.send(formData)
  })
}

