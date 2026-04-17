import { productionBlocks } from '../data'
import { ShellCard } from './ShellCard'
import { Save, Upload, WandSparkles } from 'lucide-react'

function HighlightedTitle({ title }: { title: string }) {
  const words = title.split(' ')
  const lastWord = words[words.length - 1]
  const prefix = words.slice(0, -1).join(' ')

  return (
    <h3 className="text-4xl font-bold tracking-tight">
      {prefix} <span className="text-blue-400">{lastWord}</span>
    </h3>
  )
}

export function StudioBlocksSection() {
  return (
    <section className="mx-auto max-w-6xl space-y-10 px-4 pb-24 md:px-8">
      {productionBlocks.map((title) => (
        <ShellCard key={title}>
          <HighlightedTitle title={title} />
          <p className="mt-2 text-sm text-slate-400">
            Production workspace block based on your reference layout. This area is ready for API
            integration and reusable form components.
          </p>
          <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div className="flex h-28 items-center justify-center rounded-lg border border-dashed border-slate-700 bg-slate-900/50">
              <Upload size={22} className="text-slate-500" />
            </div>
            <textarea
              rows={3}
              placeholder="Description..."
              className="mt-4 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-300 outline-none"
            />
            <div className="mt-4 flex gap-2">
              <button className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-2 text-sm font-medium text-white">
                <WandSparkles size={14} />
                Generate
              </button>
              <button className="inline-flex items-center gap-1 rounded-lg border border-blue-500 px-4 py-2 text-sm text-blue-300">
                <Save size={14} />
                Save
              </button>
            </div>
          </div>
        </ShellCard>
      ))}
    </section>
  )
}
