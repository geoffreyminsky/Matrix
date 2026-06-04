import { useEffect, useState } from 'react'
import { Film, WandSparkles } from 'lucide-react'
import { ShellCard } from '../../ShellCard'
import type { CreateFilmStudioController } from '../../../../../hooks/useCreateFilm'

type Props = {
  studio: CreateFilmStudioController
}

export function ScenesPanel({ studio }: Props) {
  const scenes = studio.state.scenes
  const [activeSceneId, setActiveSceneId] = useState<string>(scenes[0]?.id ?? '')
  const [busySceneId, setBusySceneId] = useState<string | null>(null)

  useEffect(() => {
    if (scenes.length === 0) {
      setActiveSceneId('')
      return
    }
    if (!scenes.some((scene) => scene.id === activeSceneId)) {
      setActiveSceneId(scenes[0].id)
    }
  }, [scenes, activeSceneId])

  if (scenes.length === 0) {
    return (
      <ShellCard>
        <h3 className="text-lg font-semibold text-white">Scene Keyframes</h3>
        <p className="mt-3 text-sm text-slate-400">
          Extract scenes from the <strong className="text-slate-300">Story Text</strong> tab first. OpenAI splits your story into ordered scenes with cinematic image prompts.
        </p>
      </ShellCard>
    )
  }

  const activeScene = scenes.find((scene) => scene.id === activeSceneId) ?? scenes[0]

  return (
    <ShellCard>
      <h3 className="inline-flex items-center gap-2 text-xl font-semibold text-white">
        <Film size={18} className="text-blue-400" />
        Scene Keyframes
      </h3>
      <p className="mt-2 text-sm text-slate-400">
        Generate a Runway keyframe image for each scene using the OpenAI scene prompt. Reference images you uploaded for characters appearing in a scene are used to keep visuals consistent.
      </p>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-2">
          {scenes.map((scene, index) => {
            const selected = scene.id === activeScene.id
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => setActiveSceneId(scene.id)}
                className={`w-full rounded-lg border p-3 text-left transition ${
                  selected
                    ? 'border-blue-400 bg-blue-500/15'
                    : 'border-slate-700 hover:border-slate-500'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-100">
                    {index + 1}. {scene.title}
                  </p>
                  {scene.imageUrl ? (
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                      keyframe ready
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-slate-400">{scene.summary}</p>
                <p className="mt-2 text-[10px] uppercase tracking-wide text-slate-500">
                  {scene.location} • {scene.timeOfDay}
                </p>
              </button>
            )
          })}
        </div>

        <aside className="rounded-lg border border-slate-700 bg-slate-950/60 p-4">
          <h4 className="text-base font-semibold text-slate-100">{activeScene.title}</h4>
          <p className="mt-2 text-sm text-slate-300">{activeScene.summary}</p>

          <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Runway image prompt
          </p>
          <p className="mt-1 max-h-40 overflow-y-auto rounded-lg border border-slate-800 bg-slate-900/80 p-3 text-xs text-slate-300">
            {activeScene.imagePrompt}
          </p>

          {activeScene.imageUrl ? (
            <div className="mt-3 space-y-2">
              <img
                src={activeScene.imageUrl}
                alt={`Keyframe for ${activeScene.title}`}
                className="w-full rounded-lg border border-slate-800 object-cover"
              />
              <a
                href={activeScene.imageUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex text-xs font-medium text-blue-300 underline"
              >
                Open full-size keyframe
              </a>
            </div>
          ) : null}

          <button
            type="button"
            disabled={busySceneId !== null}
            onClick={() => {
              void (async () => {
                setBusySceneId(activeScene.id)
                try {
                  await studio.generateSceneKeyframe(activeScene.id)
                } finally {
                  setBusySceneId(null)
                }
              })()
            }}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <WandSparkles size={14} />
            {busySceneId === activeScene.id
              ? 'Generating...'
              : activeScene.imageUrl
                ? 'Regenerate Keyframe'
                : 'Generate Keyframe'}
          </button>
        </aside>
      </div>
    </ShellCard>
  )
}
