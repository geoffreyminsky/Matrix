import { FolderOpen, Play, Save, Upload } from 'lucide-react'
import { ShellCard } from '../../ShellCard'

export function VideoOutputPanel() {
  return (
    <ShellCard>
      <h3 className="inline-flex items-center gap-2 text-xl font-semibold text-white">
        <Play size={18} className="text-blue-400" />
        Video Output
      </h3>
      <p className="mt-2 text-sm text-slate-400">
        Preview clips, add segments, and organize final folders before exporting.
      </p>
      <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/70 p-6">
        <div className="flex min-h-40 items-center justify-center rounded-lg border border-dashed border-slate-700 text-sm text-slate-400">
          <span className="inline-flex items-center gap-2">
            <Upload size={15} className="text-slate-500" />
            Upload a video to preview
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300"
          >
            <FolderOpen size={12} />
            From Saved
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300"
          >
            <FolderOpen size={12} />
            Folders
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-lg border border-blue-500 px-3 py-2 text-xs text-blue-300"
          >
            <Save size={12} />
            Save
          </button>
        </div>
      </div>
    </ShellCard>
  )
}
