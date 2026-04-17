import { PrimaryButton } from '../../../components/ui/PrimaryButton'
import type { ScenePlan, StoryPlan } from '../types'
import { buildRunwayPrompt } from '../prompting'

type SceneGeneratorPanelProps = {
  plan: StoryPlan
  activeSceneId: string
  onActiveSceneChange: (sceneId: string) => void
  onGenerateSceneImage: () => void
  sceneImages: Record<string, string>
  isBusy: boolean
}

function SceneOption({
  scene,
  selected,
  onClick,
}: {
  scene: ScenePlan
  selected: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-lg border p-3 text-left transition ${
        selected
          ? 'border-blue-400 bg-blue-50'
          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
      }`}
    >
      <p className="text-sm font-semibold text-slate-900">{scene.title}</p>
      <p className="mt-1 text-sm text-slate-600">{scene.summary}</p>
      <p className="mt-2 text-xs uppercase tracking-wide text-slate-500">
        {scene.location} • {scene.timeOfDay}
      </p>
    </button>
  )
}

export function SceneGeneratorPanel({
  plan,
  activeSceneId,
  onActiveSceneChange,
  onGenerateSceneImage,
  sceneImages,
  isBusy,
}: SceneGeneratorPanelProps) {
  const selectedScene = plan.scenes.find((scene) => scene.id === activeSceneId) ?? plan.scenes[0]
  const generatedImageUrl = selectedScene ? sceneImages[selectedScene.id] : null

  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
      <div className="space-y-3">
        {plan.scenes.map((scene) => (
          <SceneOption
            key={scene.id}
            scene={scene}
            selected={selectedScene?.id === scene.id}
            onClick={() => onActiveSceneChange(scene.id)}
          />
        ))}
      </div>

      <aside className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        {selectedScene ? (
          <div className="space-y-4">
            <div>
              <h4 className="text-base font-semibold text-slate-900">{selectedScene.title}</h4>
              <p className="mt-2 text-sm text-slate-700">{selectedScene.summary}</p>
            </div>

            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Runway Prompt Preview
              </p>
              <p className="max-h-56 overflow-y-auto rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-700">
                {buildRunwayPrompt(selectedScene, plan)}
              </p>
            </div>

            <PrimaryButton onClick={onGenerateSceneImage} disabled={isBusy}>
              Generate Scene Keyframe
            </PrimaryButton>

            {generatedImageUrl ? (
              <a
                href={generatedImageUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex text-sm font-medium text-blue-700 underline"
              >
                Open latest generated image
              </a>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-slate-600">No scenes available yet.</p>
        )}
      </aside>
    </div>
  )
}
