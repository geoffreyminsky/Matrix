import { BookOpenText, Clapperboard, Save, UserRoundSearch } from 'lucide-react'
import { ShellCard } from '../../ShellCard'
import type { CreateFilmStudioController } from '../../../../../hooks/useCreateFilm'

type Props = {
  studio: CreateFilmStudioController
}

export function StoryUploadPanel({ studio }: Props) {
  const titleLength = studio.state.title.trim().length
  const storyLength = studio.state.story.trim().length

  return (
    <ShellCard>
      <h3 className="inline-flex items-center gap-2 text-xl font-semibold text-white">
        <BookOpenText size={18} className="text-blue-400" />
        Story Upload
      </h3>
      <p className="mt-2 text-sm text-slate-400">
        Save your story, then extract characters and{' '}
        <strong className="font-medium text-slate-300">scene image prompts</strong> via OpenAI — each scene gets a detailed visual description for your pipeline.
      </p>
      <input
        type="text"
        placeholder="Enter story title"
        value={studio.state.title}
        onChange={(event) => studio.updateTitle(event.target.value)}
        className="mt-4 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none"
      />
      <p className={`mt-2 text-xs ${titleLength > 0 ? 'text-emerald-300' : 'text-amber-300'}`}>Title is required</p>
      <textarea
        rows={7}
        placeholder="Paste or write your story here..."
        value={studio.state.story}
        onChange={(event) => studio.updateStory(event.target.value)}
        className="mt-4 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none"
      />
      <p className={`mt-2 text-xs ${storyLength >= 50 ? 'text-emerald-300' : 'text-amber-300'}`}>
        {storyLength}/50+ characters required
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            void studio.saveStoryDraft()
          }}
          disabled={titleLength === 0 || storyLength < 50}
          className="inline-flex items-center gap-1 rounded-lg border border-blue-500 px-3 py-2 text-xs text-blue-300 hover:bg-blue-500/20 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save size={12} />
          Save
        </button>
        <button
          type="button"
          onClick={() => {
            void studio.extractCharactersAndScenes()
          }}
          disabled={titleLength === 0 || storyLength < 50}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-700/20 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
        >
          <UserRoundSearch size={12} />
          Extract Characters &amp; Scenes
        </button>
      </div>

      {studio.state.characters.length > 0 && (
        <div className="mt-6 rounded-lg border border-slate-700 bg-slate-950/60 p-4">
          <h4 className="inline-flex items-center gap-2 text-sm font-semibold text-slate-200">
            <Clapperboard size={16} className="text-emerald-400" />
            Characters ({studio.state.characters.length})
          </h4>
          <ul className="mt-2 flex flex-wrap gap-2">
            {studio.state.characters.map((c) => (
              <li key={c.id} className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-300">
                {c.name}
              </li>
            ))}
          </ul>
        </div>
      )}

      {studio.state.scenes.length > 0 && (
        <div className="mt-4 space-y-3">
          <h4 className="inline-flex items-center gap-2 text-sm font-semibold text-slate-200">
            <Clapperboard size={16} className="text-blue-400" />
            Scenes &amp; image prompts ({studio.state.scenes.length})
          </h4>
          <p className="text-xs text-slate-500">
            Each scene includes an OpenAI-generated <span className="text-slate-400">imagePrompt</span> you can reuse in Character / Background / Video Output flows.
          </p>
          <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
            {studio.state.scenes.map((scene, index) => (
              <details
                key={scene.id}
                className="group rounded-lg border border-slate-800 bg-slate-950/80 open:border-slate-600"
                open={index < 2}
              >
                <summary className="cursor-pointer list-none px-3 py-2 text-sm text-slate-200 marker:hidden [&::-webkit-details-marker]:hidden">
                  <span className="font-medium text-blue-200">
                    {index + 1}. {scene.title}
                  </span>
                  <span className="ml-2 text-xs text-slate-500">{scene.location}</span>
                </summary>
                <div className="space-y-2 border-t border-slate-800 px-3 py-2 text-xs text-slate-400">
                  <p>
                    <span className="font-semibold text-slate-300">Summary:</span> {scene.summary}
                  </p>
                  <p className="leading-relaxed text-slate-300">
                    <span className="font-semibold text-emerald-400">Image prompt:</span> {scene.imagePrompt}
                  </p>
                  <p className="text-slate-500">
                    Cast in scene: {(scene.characters || []).join(', ') || '—'} · {scene.timeOfDay} · {scene.cameraDirection}
                  </p>
                </div>
              </details>
            ))}
          </div>
        </div>
      )}
    </ShellCard>
  )
}
