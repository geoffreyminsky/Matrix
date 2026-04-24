import { BookOpenText, Save, UserRoundSearch } from 'lucide-react'
import { ShellCard } from '../../ShellCard'
import type { CreateFilmStudioController } from '../../../../../hooks/useCreateFilm'

type Props = {
  studio: CreateFilmStudioController
}

export function StoryUploadPanel({ studio }: Props) {
  const titleLength = studio.state.title.trim().length
  const storyLength = studio.state.story.trim().length
  const disableActions = !studio.isProjectReady

  return (
    <ShellCard>
      <h3 className="inline-flex items-center gap-2 text-xl font-semibold text-white">
        <BookOpenText size={18} className="text-blue-400" />
        Story Upload
      </h3>
      <p className="mt-2 text-sm text-slate-400">
        Paste your script and extract characters before generating scenes.
      </p>
      <input
        type="text"
        placeholder="Enter story title"
        value={studio.state.title}
        onChange={(event) => studio.updateTitle(event.target.value)}
        className="mt-4 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none"
      />
      <p className={`mt-2 text-xs ${titleLength > 0 ? 'text-emerald-300' : 'text-amber-300'}`}>
        Title is required
      </p>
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
          disabled={disableActions || titleLength === 0 || storyLength < 50}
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
          disabled={disableActions || titleLength === 0 || storyLength < 50}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-700/20 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
        >
          <UserRoundSearch size={12} />
          Extract Characters
        </button>
   
      </div>
    </ShellCard>
  )
}
