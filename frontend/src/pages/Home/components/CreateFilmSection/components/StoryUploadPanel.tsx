import { BookOpenText, Save, UserRoundSearch } from 'lucide-react'
import { ShellCard } from '../../ShellCard'

export function StoryUploadPanel() {
  return (
    <ShellCard>
      <h3 className="inline-flex items-center gap-2 text-xl font-semibold text-white">
        <BookOpenText size={18} className="text-blue-400" />
        Story Upload
      </h3>
      <p className="mt-2 text-sm text-slate-400">
        Paste your script and extract characters before generating scenes.
      </p>
      <textarea
        rows={7}
        placeholder="Paste or write your story here..."
        className="mt-4 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none"
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="inline-flex items-center gap-1 rounded-lg border border-blue-500 px-3 py-2 text-xs text-blue-300"
        >
          <Save size={12} />
          Save
        </button>
        <button
          type="button"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300"
        >
          <UserRoundSearch size={12} />
          Extract Characters
        </button>
      </div>
    </ShellCard>
  )
}
