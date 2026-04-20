import { Image, Save, Upload, WandSparkles } from 'lucide-react'
import { ShellCard } from '../../ShellCard'

export function BackgroundMappingPanel() {
  return (
    <ShellCard>
      <h3 className="inline-flex items-center gap-2 text-xl font-semibold text-white">
        <Image size={18} className="text-blue-400" />
        Background Mapping
      </h3>
      <p className="mt-2 text-sm text-slate-400">
        Upload background images or videos and describe how scenes should be generated.
      </p>
      <div className="mt-4 rounded-lg border border-dashed border-slate-700 bg-slate-950/70 p-6 text-center text-sm text-slate-400">
        <Upload size={18} className="mx-auto mb-2 text-slate-500" />
        Upload background assets (up to 20 files)
      </div>
      <textarea
        rows={4}
        placeholder="Describe what should happen in the background..."
        className="mt-4 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none"
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-2 text-sm font-medium text-white"
        >
          <WandSparkles size={14} />
          Generate Video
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
