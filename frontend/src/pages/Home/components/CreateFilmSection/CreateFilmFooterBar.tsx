import { WandSparkles } from 'lucide-react'

const summaryItems = ['Story', 'Backgrounds (0)', 'Characters (0)', 'Mapped (0)']

export function CreateFilmFooterBar() {
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-slate-400">
      {summaryItems.map((item) => (
        <span key={item}>{item}</span>
      ))}
      <button className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-2 font-medium text-white">
        <WandSparkles size={14} />
        Generate Video
      </button>
    </div>
  )
}
