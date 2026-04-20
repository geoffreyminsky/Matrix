import { Save, UserRoundSearch } from 'lucide-react'
import { ShellCard } from '../ShellCard'

export function StoryTextPanel() {
  return (
    <ShellCard>
      <h3 className="text-lg font-semibold">Story Text</h3>
      <textarea
        rows={6}
        placeholder="Paste or write your story here..."
        className="mt-3 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none"
      />
      <div className="mt-3 flex gap-2">
        <button className="inline-flex items-center gap-1 rounded-lg border border-blue-500 px-3 py-2 text-xs text-blue-300">
          <Save size={12} />
          Save
        </button>
        <button className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300">
          <UserRoundSearch size={12} />
          Extract Characters
        </button>
      </div>
    </ShellCard>
  )
}
