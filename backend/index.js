import dotenv from 'dotenv'
import express from 'express'
import cors from 'cors'
import RunwayML, { TaskFailedError } from '@runwayml/sdk'

dotenv.config({ path: '.env.local' })
dotenv.config()

const app = express()
const port = Number(process.env.PORT || 8787)
const runwayVersion = process.env.RUNWAY_API_VERSION || '2024-11-06'
const openAiModel = process.env.OPENAI_MODEL || 'gpt-5.4'
const runwayModel = process.env.RUNWAY_MODEL || 'gen4_image'

app.use(cors())
app.use(express.json({ limit: '1mb' }))

function sanitizeErrorMessage(message, fallback) {
  if (!message || typeof message !== 'string') {
    return fallback
  }
  return message.replace(/sk-[A-Za-z0-9_-]+/g, '***').replace(/key_[A-Za-z0-9_-]+/g, '***')
}

async function requestWithTimeout(url, options = {}, timeoutMs = 20000) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { ...options, signal: controller.signal })
  } finally {
    clearTimeout(timeoutId)
  }
}

function validateApiKey(req, res) {
  const apiKey = req.body?.apiKey
  if (!apiKey || typeof apiKey !== 'string') {
    res.status(400).json({ ok: false, message: 'Please provide a valid API key string.' })
    return null
  }
  return apiKey.trim()
}

function getRunwayApiKey(req, res) {
  const bodyApiKey = typeof req.body?.apiKey === 'string' ? req.body.apiKey.trim() : ''
  const envApiKey =
    process.env.RUNWAY_API_KEY?.trim() || process.env.VITE_RUNWAY_API_KEY?.trim() || ''
  const key = bodyApiKey || envApiKey
  if (!key) {
    res.status(400).json({
      ok: false,
      message: 'Missing Runway API key. Set VITE_RUNWAY_API_KEY in .env.local.',
    })
    return null
  }
  return key
}

function validatePrompt(req, res) {
  const prompt = req.body?.prompt
  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    res.status(400).json({ ok: false, message: 'Please provide a non-empty prompt.' })
    return null
  }
  return prompt.trim()
}

function getRunwayReferenceImages(req) {
  if (!Array.isArray(req.body?.referenceImages)) return []
  return req.body.referenceImages
    .filter((img) => typeof img?.uri === 'string' && img.uri.trim())
    .map((img) => {
      const out = { uri: img.uri.trim() }
      if (typeof img?.tag === 'string' && img.tag.trim()) out.tag = img.tag.trim()
      return out
    })
}

function formatErrorForResponse(error) {
  if (error && typeof error === 'object' && typeof error.status === 'number') {
    const issues = Array.isArray(error?.error?.issues) ? error.error.issues : []
    const issueText = issues
      .map((i) => {
        const path = Array.isArray(i?.path) ? i.path.join('') : 'request'
        return `${path}: ${i?.message || 'Validation failed.'}`
      })
      .join('\n')
    return {
      status: error.status,
      message: error?.error?.error || error.message || 'Runway API error.',
      details: issueText || undefined,
    }
  }
  return {
    status: 500,
    message: error instanceof Error ? error.message : 'Unknown error.',
    details: undefined,
  }
}

app.post('/api/generate/openai', async (req, res) => {
  const apiKey = validateApiKey(req, res)
  const prompt = validatePrompt(req, res)
  if (!prompt) return
  if (!apiKey) return

  try {
    const response = await requestWithTimeout('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ model: openAiModel, input: prompt }),
    })

    const data = await response.json().catch(() => ({}))
    if (!response.ok) {
      return res.status(response.status).json({
        ok: false,
        provider: 'openai',
        status: response.status,
        message:
          data?.error?.message ||
          sanitizeErrorMessage(response.statusText, 'OpenAI generation failed.'),
      })
    }

    const outputText = typeof data?.output_text === 'string' ? data.output_text : ''
    return res.json({
      ok: true,
      provider: 'openai',
      status: response.status,
      message: 'OpenAI generation succeeded.',
      details: outputText || 'No text output returned.',
      model: data?.model || openAiModel,
    })
  } catch (error) {
    return res.status(500).json({
      ok: false,
      provider: 'openai',
      status: 500,
      message: sanitizeErrorMessage(
        error instanceof Error ? error.message : '',
        'Unable to reach OpenAI right now.',
      ),
    })
  }
})

app.post('/api/generate/runway', async (req, res) => {
  const apiKey = getRunwayApiKey(req, res)
  const prompt = validatePrompt(req, res)
  const referenceImages = getRunwayReferenceImages(req)
  if (!prompt) return
  if (!apiKey) return

  try {
    const client = new RunwayML({ apiKey })

    const createParams = {
      model: runwayModel,
      promptText: prompt,
      ratio: '1920:1080',
    }
    if (referenceImages.length > 0) {
      createParams.referenceImages = referenceImages
    }

    const createPromise = client.textToImage.create(createParams)

    if (typeof createPromise.waitForTaskOutput !== 'function') {
      const taskCreated = await createPromise
      let taskResult = taskCreated
      for (let i = 0; i < 30; i++) {
        await new Promise((r) => setTimeout(r, 5000))
        taskResult = await client.tasks.retrieve(taskCreated.id)
        if (['SUCCEEDED', 'FAILED', 'CANCELLED'].includes(taskResult.status)) break
      }

      if (taskResult.status === 'SUCCEEDED') {
        const output = Array.isArray(taskResult.output) ? taskResult.output : []
        return res.json({
          ok: true,
          provider: 'runway',
          status: 200,
          message: 'Runway generation succeeded.',
          details: output.length > 0 ? output.join('\n') : '',
          model: runwayModel,
          taskId: taskResult.id,
          taskStatus: taskResult.status,
        })
      }

      if (taskResult.status === 'FAILED' || taskResult.status === 'CANCELLED') {
        throw new TaskFailedError(taskResult)
      }

      return res.json({
        ok: false,
        provider: 'runway',
        status: 202,
        message: `Runway task still ${taskResult.status} after polling.`,
        model: runwayModel,
        taskId: taskResult.id,
        taskStatus: taskResult.status,
      })
    }

    const task = await createPromise.waitForTaskOutput()
    const output = Array.isArray(task?.output) ? task.output : []
    return res.json({
      ok: true,
      provider: 'runway',
      status: 200,
      message: 'Runway generation succeeded.',
      details: output.length > 0 ? output.join('\n') : '',
      model: runwayModel,
      taskId: task?.id,
      taskStatus: task?.status,
    })
  } catch (error) {
    if (error instanceof TaskFailedError) {
      return res.status(500).json({
        ok: false,
        provider: 'runway',
        status: 500,
        message: 'The image failed to generate.',
        details: JSON.stringify(error.taskDetails, null, 2),
      })
    }

    const formatted = formatErrorForResponse(error)
    return res.status(formatted.status).json({
      ok: false,
      provider: 'runway',
      status: formatted.status,
      message: sanitizeErrorMessage(formatted.message, 'Unable to reach Runway right now.'),
      details: formatted.details,
    })
  }
})

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.listen(port, () => {
  console.log(`API tester server running on http://localhost:${port}`)
})
