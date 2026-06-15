import { useEffect, useState } from 'react'
import { Clapperboard, Film, Play, WandSparkles } from 'lucide-react'
import { ShellCard } from '../../ShellCard'
import type { CreateFilmStudioController } from '../../../../../hooks/useCreateFilm'

type Props = {
  studio: CreateFilmStudioController
}

const MIN_SCENES_FOR_LONG_FILM = 60
const CLIP_SECONDS = 10

function formatRuntimeMinutes(sceneCount: number): string {
  return `${Math.round(((sceneCount * CLIP_SECONDS) / 60) * 10) / 10}`
}

export function ScenesPanel({ studio }: Props) {
  const scenes = studio.state.scenes
  const assembly = studio.state.filmAssembly
  const [activeSceneId, setActiveSceneId] = useState<string>(scenes[0]?.id ?? '')
  const [busySceneId, setBusySceneId] = useState<string | null>(null)
  const [buildingFilm, setBuildingFilm] = useState(false)

  const readyVideos = scenes.filter((s) => s.videoStatus === 'ready' || s.videoUrl).length
  const estimatedMinutes = formatRuntimeMinutes(scenes.length)
  const canBuildFullFilm = scenes.length >= MIN_SCENES_FOR_LONG_FILM
  const isBuilding =
    assembly?.status === 'generating_scenes' ||
    assembly?.status === 'assembling' ||
    buildingFilm

  useEffect(() => {
    if (scenes.length === 0) {
      setActiveSceneId('')
      return
    }
    if (!scenes.some((scene) => scene.id === activeSceneId)) {
      setActiveSceneId(scenes[0].id)
    }
  }, [scenes, activeSceneId])

  useEffect(() => {
    if (assembly?.status === 'completed' || assembly?.status === 'failed') {
      setBuildingFilm(false)
    }
  }, [assembly?.status])

  if (scenes.length === 0) {
    return (
      <ShellCard>
        <h3 className="text-lg font-semibold text-white">Scene Keyframes</h3>
        <p className="mt-3 text-sm text-slate-400">
          Extract scenes from the <strong className="text-slate-300">Story Text</strong> tab first. For a{' '}
          <strong className="text-slate-300">10+ minute film</strong>, use a long story — the planner targets at
          least 60 scenes (~10 seconds each).
        </p>
      </ShellCard>
    )
  }

  const activeScene = scenes.find((scene) => scene.id === activeSceneId) ?? scenes[0]
  const progressPct =
    assembly && assembly.totalScenes > 0
      ? Math.round((assembly.completedScenes / assembly.totalScenes) * 100)
      : 0

  return (
    <ShellCard>
      <h3 className="inline-flex items-center gap-2 text-xl font-semibold text-white">
        <Film size={18} className="text-blue-400" />
        Scenes &amp; Full Film
      </h3>
      <p className="mt-2 text-sm text-slate-400">
        {scenes.length} scenes × ~{CLIP_SECONDS}s ≈ <strong className="text-slate-200">{estimatedMinutes} min</strong>{' '}
        when assembled. Map characters first for visual consistency, then build the full film.
      </p>

      <div className="mt-4 rounded-lg border border-slate-700 bg-slate-950/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-slate-300">
            <span className="font-medium text-emerald-300">{readyVideos}</span> / {scenes.length} scene clips ready
          </div>
          <button
            type="button"
            disabled={!canBuildFullFilm || isBuilding || busySceneId !== null}
            onClick={() => {
              setBuildingFilm(true)
              void studio.buildFullFilm().finally(() => {
                if (studio.state.filmAssembly?.status !== 'generating_scenes') {
                  setBuildingFilm(false)
                }
              })
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Clapperboard size={14} />
            {isBuilding ? 'Building film…' : `Build Full Film (~${estimatedMinutes} min)`}
          </button>
        </div>

        {!canBuildFullFilm ? (
          <p className="mt-2 text-xs text-amber-400">
            Need at least {MIN_SCENES_FOR_LONG_FILM} scenes for 10+ minutes. Re-extract from a longer story.
          </p>
        ) : null}

        {isBuilding && assembly ? (
          <div className="mt-3 space-y-2">
            <div className="flex justify-between text-xs text-slate-400">
              <span>
                {assembly.status === 'assembling'
                  ? 'Stitching clips with FFmpeg…'
                  : `Generating scene ${assembly.completedScenes} of ${assembly.totalScenes}`}
              </span>
              <span>{progressPct}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-emerald-400 transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        ) : null}

        {assembly?.status === 'completed' && assembly.finalFilmUrl ? (
          <div className="mt-3 rounded-lg border border-emerald-700/50 bg-emerald-950/30 p-3 text-sm">
            <p className="font-medium text-emerald-300">Final film ready</p>
            <a
              href={assembly.finalFilmUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-block text-xs text-blue-300 underline"
            >
              Open full film (~{formatRuntimeMinutes(assembly.totalScenes || scenes.length)} min)
            </a>
          </div>
        ) : null}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <div className="max-h-[520px] space-y-2 overflow-y-auto pr-1">
          {scenes.map((scene, index) => {
            const selected = scene.id === activeScene.id
            const hasVideo = Boolean(scene.videoUrl || scene.videoStatus === 'ready')
            const hasKeyframe = Boolean(scene.imageUrl)
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => setActiveSceneId(scene.id)}
                className={`w-full rounded-lg border p-3 text-left transition ${
                  selected ? 'border-blue-400 bg-blue-500/15' : 'border-slate-700 hover:border-slate-500'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-100">
                    {index + 1}. {scene.title}
                  </p>
                  <div className="flex gap-1">
                    {hasKeyframe ? (
                      <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-[10px] text-blue-300">img</span>
                    ) : null}
                    {hasVideo ? (
                      <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-300">
                        clip
                      </span>
                    ) : scene.videoStatus === 'generating' ? (
                      <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] text-amber-300">…</span>
                    ) : null}
                  </div>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-slate-400">{scene.summary}</p>
              </button>
            )
          })}
        </div>

        <aside className="rounded-lg border border-slate-700 bg-slate-950/60 p-4">
          <h4 className="text-base font-semibold text-slate-100">{activeScene.title}</h4>
          <p className="mt-2 text-sm text-slate-300">{activeScene.summary}</p>

          {activeScene.imageUrl ? (
            <img
              src={activeScene.imageUrl}
              alt={`Keyframe for ${activeScene.title}`}
              className="mt-3 w-full rounded-lg border border-slate-800 object-cover"
            />
          ) : null}

          {activeScene.videoUrl ? (
            <video
              src={activeScene.videoUrl}
              controls
              className="mt-3 w-full rounded-lg border border-slate-800"
            />
          ) : null}

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busySceneId !== null || isBuilding}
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
              className="inline-flex items-center gap-2 rounded-lg border border-blue-500 px-3 py-2 text-xs text-blue-300 disabled:opacity-50"
            >
              <WandSparkles size={12} />
              Keyframe
            </button>
            <button
              type="button"
              disabled={busySceneId !== null || isBuilding}
              onClick={() => {
                void (async () => {
                  setBusySceneId(activeScene.id)
                  try {
                    await studio.generateSceneVideoClip(activeScene.id)
                  } finally {
                    setBusySceneId(null)
                  }
                })()
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-600 px-3 py-2 text-xs text-emerald-300 disabled:opacity-50"
            >
              <Play size={12} />
              Scene clip (~{CLIP_SECONDS}s)
            </button>
          </div>
        </aside>
      </div>
    </ShellCard>
  )
}
