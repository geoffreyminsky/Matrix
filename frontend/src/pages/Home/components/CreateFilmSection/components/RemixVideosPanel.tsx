import { Save, Shuffle, Upload } from 'lucide-react'
import { ShellCard } from '../../ShellCard'

export function RemixVideosPanel() {
  return (
    <ShellCard>
      <h3 className="inline-flex items-center gap-2 text-xl font-semibold text-white">
        <Shuffle size={18} className="text-blue-400" />
        Remix Videos
      </h3>
      <p className="mt-2 text-sm text-slate-400">
        Combine clips and tune language, voice, and lip-sync options in one pass.
      </p>
      <div className="mt-4 rounded-lg border border-dashed border-slate-700 bg-slate-950/70 p-6 text-center text-sm text-slate-400">
        <Upload size={18} className="mx-auto mb-2 text-slate-500" />
        Upload videos to remix (2-20 files)
      </div>
      <textarea
        rows={3}
        placeholder="Describe how you want to remix the videos..."
        className="mt-4 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none"
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-2 text-sm font-medium text-white"
        >
          <Shuffle size={14} />
          Remix Videos
        </button>
        <button
          type="button"
          className="inline-flex items-center gap-1 rounded-lg border border-blue-500 px-4 py-2 text-sm text-blue-300"
        >
          <Save size={14} />
          Save
        </button>
      </div>
    </ShellCard>
  )
}
