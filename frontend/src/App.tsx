import OpenAI from 'openai'
import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'

type Provider = 'openai' | 'runway'

type TestResult = {
  ok: boolean
  provider?: string
  status?: number
  message: string
  details?: string
  model?: string
  taskId?: string
  taskStatus?: string
}

type ReferenceImageInput = {
  uri: string
  tag: string
}

// const OPENAI_MODEL = 'gpt-4.1-mini-2025-04-14' 
const OPENAI_MODEL = 'gpt-5.4' 
const RUNWAY_MODEL = 'gen4_image'
const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY ?? ''

function App() {
  const [openAiPrompt, setOpenAiPrompt] = useState('Write a haiku about coding')
  const [runwayPrompt, setRunwayPrompt] = useState(
    'A cinematic sunset over futuristic Seoul, ultra detailed, vibrant neon lights',
  )
  const [runwayReferenceImages, setRunwayReferenceImages] = useState<ReferenceImageInput[]>([
    {
      uri: '',
      tag: '',
    },
    {
      uri: '',
      tag: '',
    },
  ])
  const [loadingProvider, setLoadingProvider] = useState<Provider | null>(null)
  const [results, setResults] = useState<Record<Provider, TestResult | null>>({
    openai: null,
    runway: null,
  })

  const isBusy = useMemo(() => loadingProvider !== null, [loadingProvider])

  async function generateOpenAi(prompt: string) {
    const client = new OpenAI({
      apiKey: OPENAI_API_KEY,
      dangerouslyAllowBrowser: true,
    })

    const response = await client.responses.create({
      model: OPENAI_MODEL,
      input: prompt,
    })

    const text = response.output_text || 'No text output returned.'

    setResults((prev) => ({
      ...prev,
      openai: {
        ok: true,
        provider: 'openai',
        message: 'OpenAI generation succeeded.',
        details: text,
        model: response.model,
      },
    }))
  }

  async function generateRunway(prompt: string) {
    const createResponse = await fetch('/api/generate/runway', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        referenceImages: runwayReferenceImages
          .map((image) => ({
            uri: image.uri.trim(),
            tag: image.tag.trim(),
          }))
          .filter((image) => image.uri),
      }),
    })

    const createData = await createResponse.json()
    if (!createResponse.ok) {
      setResults((prev) => ({
        ...prev,
        runway: {
          ok: false,
          provider: 'runway',
          message: createData?.message || 'Runway request failed.',
          details: createData?.details,
          model: createData?.model || RUNWAY_MODEL,
          taskId: createData?.taskId,
          taskStatus: createData?.taskStatus,
          status: createData?.status ?? createResponse.status,
        },
      }))
      return
    }

    setResults((prev) => ({
      ...prev,
      runway: {
        ok: !!createData?.ok,
        provider: 'runway',
        message: createData?.message || 'Runway request completed.',
        details: createData?.details,
        model: createData?.model || RUNWAY_MODEL,
        taskId: createData?.taskId,
        taskStatus: createData?.taskStatus,
        status: createData?.status,
      },
    }))
  }

  function updateReferenceImage(index: number, field: keyof ReferenceImageInput, value: string) {
    setRunwayReferenceImages((prev) =>
      prev.map((image, imageIndex) =>
        imageIndex === index ? { ...image, [field]: value } : image,
      ),
    )
  }

  async function generate(provider: Provider, prompt: string) {
    const trimmedPrompt = prompt.trim()
    if (!trimmedPrompt) {
      setResults((prev) => ({
        ...prev,
        [provider]: {
          ok: false,
          message: 'Please enter a prompt first.',
        },
      }))
      return
    }

    if (provider === 'openai' && !OPENAI_API_KEY) {
      setResults((prev) => ({
        ...prev,
        openai: {
          ok: false,
          message: 'Missing `VITE_OPENAI_API_KEY` in `.env.local`.',
        },
      }))
      return
    }

    setLoadingProvider(provider)
    setResults((prev) => ({ ...prev, [provider]: null }))

    try {
      if (provider === 'openai') {
        await generateOpenAi(trimmedPrompt)
      } else {
        await generateRunway(trimmedPrompt)
      }
    } catch (error) {
      setResults((prev) => ({
        ...prev,
        [provider]: {
          ok: false,
          message: error instanceof Error ? error.message : 'Request failed.',
        },
      }))
    } finally {
      setLoadingProvider(null)
    }
  }

  function handleSubmit(event: FormEvent, provider: Provider) {
    event.preventDefault()
    const prompt = provider === 'openai' ? openAiPrompt : runwayPrompt
    void generate(provider, prompt)
  }

  return (
    <main className="app-shell">
      <header className="hero">
        <h1>OpenAI + Runway Prompt Tester</h1>
        <p>
          Keys are loaded from local env values, and the page only asks for prompts.
        </p>
      </header>

      <section className="grid">
        <article className="card">
          <h2>OpenAI</h2>
          <p className="hint">Uses the browser SDK style you provided with `responses.create()`.</p>
          <form onSubmit={(event) => handleSubmit(event, 'openai')}>
            <label htmlFor="openai-prompt">Prompt</label>
            <textarea
              id="openai-prompt"
              rows={5}
              placeholder="Write a prompt to generate a real OpenAI response..."
              value={openAiPrompt}
              onChange={(event) => setOpenAiPrompt(event.target.value)}
            />
            <button type="submit" disabled={isBusy}>
              {loadingProvider === 'openai' ? 'Generating...' : 'Generate with OpenAI'}
            </button>
          </form>
          {results.openai && <ResultPanel result={results.openai} providerName="OpenAI" />}
        </article>

        <article className="card">
          <h2>Runway</h2>
          <p className="hint">
            Uses the Runway SDK on the server. Reference images are optional and must be public,
            fetchable URLs.
          </p>
          <form onSubmit={(event) => handleSubmit(event, 'runway')}>
            <label htmlFor="runway-prompt">Prompt</label>
            <textarea
              id="runway-prompt"
              rows={5}
              placeholder="Write a prompt to generate a real Runway image..."
              value={runwayPrompt}
              onChange={(event) => setRunwayPrompt(event.target.value)}
            />
            <label htmlFor="runway-ref-uri-0">Reference image 1 URL</label>
            <input
              id="runway-ref-uri-0"
              type="url"
              placeholder="https://example.com/image-1.jpg"
              value={runwayReferenceImages[0].uri}
              onChange={(event) => updateReferenceImage(0, 'uri', event.target.value)}
            />
            <label htmlFor="runway-ref-tag-0">Reference image 1 tag</label>
            <input
              id="runway-ref-tag-0"
              type="text"
              placeholder="EiffelTower"
              value={runwayReferenceImages[0].tag}
              onChange={(event) => updateReferenceImage(0, 'tag', event.target.value)}
            />
            <label htmlFor="runway-ref-uri-1">Reference image 2 URL</label>
            <input
              id="runway-ref-uri-1"
              type="url"
              placeholder="https://example.com/image-2.jpg"
              value={runwayReferenceImages[1].uri}
              onChange={(event) => updateReferenceImage(1, 'uri', event.target.value)}
            />
            <label htmlFor="runway-ref-tag-1">Reference image 2 tag</label>
            <input
              id="runway-ref-tag-1"
              type="text"
              placeholder="StarryNight"
              value={runwayReferenceImages[1].tag}
              onChange={(event) => updateReferenceImage(1, 'tag', event.target.value)}
            />
            <button type="submit" disabled={isBusy}>
              {loadingProvider === 'runway' ? 'Generating...' : 'Generate with Runway'}
            </button>
          </form>
          {results.runway && <ResultPanel result={results.runway} providerName="Runway" />}
        </article>
      </section>
    </main>
  )
}

type ResultPanelProps = {
  result: TestResult
  providerName: string
}

function ResultPanel({ result, providerName }: ResultPanelProps) {
  return (
    <div className={`result ${result.ok ? 'ok' : 'error'}`}>
      <strong>{result.ok ? `${providerName} generation succeeded.` : 'Generation failed.'}</strong>
      <p>{result.message}</p>
      {result.model && <p>Model: {result.model}</p>}
      {result.taskId && <p>Task ID: {result.taskId}</p>}
      {result.taskStatus && <p>Task status: {result.taskStatus}</p>}
      {result.details && <p>{result.details}</p>}
      {typeof result.status === 'number' && <p>Status: {result.status}</p>}
    </div>
  )
}

export default App
