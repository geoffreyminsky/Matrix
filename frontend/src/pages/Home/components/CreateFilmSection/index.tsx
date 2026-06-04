import { SectionHeading } from '../SectionHeading'
import {
  CreateFilmTabs,
  CharacterMappingPanel,
  BackgroundMappingPanel,
  ExpressionMappingPanel,
  CreateFilmFooterBar,
  RemixVideosPanel,
  ScenesPanel,
  StoryUploadPanel,
  VideoOutputPanel,
} from './components'
import { useCreateFilm } from '../../../../hooks/useCreateFilm'

export function CreateFilmSection() {
  const studio = useCreateFilm()
  const { state, setActiveTab } = studio

  const storyReady = state.story.trim().length >= 50
  const hasStoryPlan = state.characters.length > 0 && state.scenes.length > 0

  const canOpenScene = storyReady && hasStoryPlan
  const canOpenCharacter = storyReady && hasStoryPlan
  const canOpenBackground = storyReady && hasStoryPlan
  const canOpenExpression = storyReady && hasStoryPlan
  const canOpenRemix = storyReady
  const canOpenOutput = storyReady

  return (
    <section id="create-film-section" className="mx-auto max-w-6xl space-y-10 px-4 md:px-8">
      <SectionHeading
        title="Create Your Film"
        subtitle="Upload your story — OpenAI splits it into scenes with image prompts — then map characters, backgrounds, and expressions to generate Runway videos."
      />
      <div className="flex justify-end">
        <button
          type="button"
          onClick={studio.createNewFilm}
          className="rounded-lg border border-blue-500 px-4 py-2 text-sm font-medium text-blue-300 transition hover:bg-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          disabled={state.status.kind === 'working'}
        >
          New Film
        </button>
      </div>
      <CreateFilmTabs
        activeTab={state.activeTab}
        onChange={setActiveTab}
        tabEnabled={{
          story: true,
          scene: canOpenScene,
          character: canOpenCharacter,
          background: canOpenBackground,
          expression: canOpenExpression,
          remix: canOpenRemix,
          output: canOpenOutput,
        }}
      />
      <div className="space-y-6">
        {state.activeTab === 'story' && <StoryUploadPanel studio={studio} />}
        {state.activeTab === 'scene' && <ScenesPanel studio={studio} />}
        {state.activeTab === 'character' && <CharacterMappingPanel studio={studio} />}
        {state.activeTab === 'background' && <BackgroundMappingPanel studio={studio} />}
        {state.activeTab === 'expression' && <ExpressionMappingPanel studio={studio} />}
        {state.activeTab === 'remix' && <RemixVideosPanel studio={studio} />}
        {state.activeTab === 'output' && <VideoOutputPanel studio={studio} />}
      </div>
      <CreateFilmFooterBar status={state.status.message} outputUrl={state.status.outputUrl} tone={state.status.kind} />
    </section>
  )
}
