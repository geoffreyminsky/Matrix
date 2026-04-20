import { Mic, Save, SmilePlus, Upload, WandSparkles } from 'lucide-react'
import { ShellCard } from '../../ShellCard'

export function ExpressionMappingPanel() {
  return (
    <ShellCard>
      <h3 className="inline-flex items-center gap-2 text-xl font-semibold text-white">
        <SmilePlus size={18} className="text-blue-400" />
        Expression Mapping
      </h3>
      <p className="mt-2 text-sm text-slate-400">
        Map expressions and dialogue to characters for lip-sync and emotional continuity.
      </p>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <input
          placeholder="Character name"
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none"
        />
        <input
          placeholder="Expression title"
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none"
        />
      </div>
      <div className="mt-3 rounded-lg border border-dashed border-slate-700 bg-slate-950/70 p-4 text-center text-sm text-slate-400">
        <Upload size={16} className="mx-auto mb-2 text-slate-500" />
        Upload expression reference files
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300"
        >
          <Mic size={12} />
          Voice Profile
        </button>
        <button
          type="button"
          className="inline-flex items-center gap-1 rounded-lg border border-blue-500 px-3 py-2 text-xs text-blue-300"
        >
          <Save size={12} />
          Save Settings
        </button>
        <button
          type="button"
          className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-blue-600 to-emerald-500 px-3 py-2 text-xs font-medium text-white"
        >
          <WandSparkles size={12} />
          Generate Video
        </button>
      </div>
    </ShellCard>
  )
}
