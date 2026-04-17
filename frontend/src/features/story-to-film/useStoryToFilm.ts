import { useMemo, useState } from 'react'
import { generateSceneImageFromRunway, generateStoryPlanFromOpenAI } from './api'
import { parseStoryPlan } from './parser'
import { buildRunwayPrompt, buildStoryPlanPrompt } from './prompting'
import type { StoryPlan } from './types'

type Status = {
  kind: 'idle' | 'working' | 'success' | 'error'
  title: string
  message?: string
}

function extractFirstUrl(text: string | undefined) {
  if (!text) return null
  const match = text.match(/https?:\/\/\S+/)
  return match ? match[0] : null
}

export function useStoryToFilm() {
  const [storyIdea, setStoryIdea] = useState('')
  const [openAiKey, setOpenAiKey] = useState('')
  const [runwayKey, setRunwayKey] = useState('')
  const [plan, setPlan] = useState<StoryPlan | null>(null)
  const [status, setStatus] = useState<Status>({ kind: 'idle', title: 'Ready' })
  const [activeSceneId, setActiveSceneId] = useState('')
  const [sceneImages, setSceneImages] = useState<Record<string, string>>({})

  const selectedScene = useMemo(
    () => plan?.scenes.find((scene) => scene.id === activeSceneId) || null,
    [activeSceneId, plan],
  )

  async function generatePlan() {
    if (!storyIdea.trim()) {
      setStatus({ kind: 'error', title: 'Story idea required', message: 'Please enter a story idea.' })
      return
    }

    if (!openAiKey.trim()) {
      setStatus({ kind: 'error', title: 'OpenAI key required', message: 'Please enter an OpenAI API key.' })
      return
    }

    setStatus({ kind: 'working', title: 'Generating story plan', message: 'Contacting OpenAI...' })

    try {
      const prompt = buildStoryPlanPrompt(storyIdea)
      const result = await generateStoryPlanFromOpenAI(openAiKey.trim(), prompt)
      const parsedPlan = parseStoryPlan(result.details || '')
      setPlan(parsedPlan)
      setActiveSceneId(parsedPlan.scenes[0]?.id || '')
      setSceneImages({})
      setStatus({
        kind: 'success',
        title: 'Story plan generated',
        message: `${parsedPlan.characters.length} characters and ${parsedPlan.scenes.length} scenes created.`,
      })
    } catch (error) {
      setStatus({
        kind: 'error',
        title: 'Failed to generate story plan',
        message: error instanceof Error ? error.message : 'Unexpected error.',
      })
    }
  }

  async function generateSceneImage() {
    if (!plan || !selectedScene) {
      setStatus({ kind: 'error', title: 'No scene selected', message: 'Generate a plan first.' })
      return
    }

    if (!runwayKey.trim()) {
      setStatus({ kind: 'error', title: 'Runway key required', message: 'Please enter a Runway API key.' })
      return
    }

    const runwayPrompt = buildRunwayPrompt(selectedScene, plan)
    setStatus({
      kind: 'working',
      title: `Generating keyframe for ${selectedScene.title}`,
      message: 'Contacting Runway...',
    })

    try {
      const result = await generateSceneImageFromRunway(runwayKey.trim(), runwayPrompt)
      const imageUrl = extractFirstUrl(result.details)

      if (imageUrl) {
        setSceneImages((current) => ({ ...current, [selectedScene.id]: imageUrl }))
      }

      setStatus({
        kind: 'success',
        title: `Runway generation complete`,
        message: imageUrl ? 'Image URL captured for selected scene.' : result.message,
      })
    } catch (error) {
      setStatus({
        kind: 'error',
        title: 'Runway generation failed',
        message: error instanceof Error ? error.message : 'Unexpected error.',
      })
    }
  }

  return {
    storyIdea,
    setStoryIdea,
    openAiKey,
    setOpenAiKey,
    runwayKey,
    setRunwayKey,
    plan,
    status,
    activeSceneId,
    setActiveSceneId,
    selectedScene,
    sceneImages,
    generatePlan,
    generateSceneImage,
  }
}
