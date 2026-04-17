import { SectionCard } from './components/ui/SectionCard'
import { StatusNotice } from './components/ui/StatusNotice'
import { SceneGeneratorPanel } from './features/story-to-film/components/SceneGeneratorPanel'
import { StoryPlanView } from './features/story-to-film/components/StoryPlanView'
import { StorySetupForm } from './features/story-to-film/components/StorySetupForm'
import { useStoryToFilm } from './features/story-to-film/useStoryToFilm'

function App() {
  const {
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
    generatePlan,
    generateSceneImage,
    sceneImages,
  } = useStoryToFilm()

  const isBusy = status.kind === 'working'

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 text-slate-900 md:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Matrix</h1>
          <p className="mt-2 max-w-3xl text-slate-600">
            Story-to-film workspace with modular architecture. Build a narrative blueprint with
            OpenAI, then generate per-scene Runway prompts and keyframes.
          </p>
        </header>

        {status.kind !== 'idle' ? (
          <StatusNotice
            tone={status.kind === 'error' ? 'error' : status.kind === 'success' ? 'success' : 'info'}
            title={status.title}
            message={status.message}
          />
        ) : null}

        <SectionCard
          title="1) Configure and generate story plan"
          subtitle="Input a story idea plus API keys to create structured characters and scenes."
        >
          <StorySetupForm
            storyIdea={storyIdea}
            onStoryIdeaChange={setStoryIdea}
            openAiKey={openAiKey}
            onOpenAiKeyChange={setOpenAiKey}
            runwayKey={runwayKey}
            onRunwayKeyChange={setRunwayKey}
            onGeneratePlan={generatePlan}
            isBusy={isBusy}
          />
        </SectionCard>

        {plan ? (
          <>
            <SectionCard
              title="2) Review generated blueprint"
              subtitle="Characters and high-level structure ready for downstream generation."
            >
              <StoryPlanView plan={plan} />
            </SectionCard>

            <SectionCard
              title="3) Generate visual keyframes per scene"
              subtitle="Select a scene, review the prompt, then call Runway."
            >
              <SceneGeneratorPanel
                plan={plan}
                activeSceneId={activeSceneId}
                onActiveSceneChange={setActiveSceneId}
                onGenerateSceneImage={generateSceneImage}
                sceneImages={sceneImages}
                isBusy={isBusy}
              />
            </SectionCard>
          </>
        ) : null}
      </div>
    </main>
  )
}

export default App
