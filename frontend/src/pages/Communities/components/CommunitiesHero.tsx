import { Globe2, Lock, Search, Sparkles } from 'lucide-react'
import { primaryFilters, topicTags } from '../data'

export function CommunitiesHero() {
  return (
    <section className="space-y-5 rounded-2xl p-6">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-xs text-blue-300">
          <Globe2 size={12} />
          Public Communities
        </span>
        <h1 className="mt-4 text-5xl font-bold tracking-tight text-white">
          Join Creative <span className="text-blue-400">Communities</span>
        </h1>
        <p className="mx-auto mt-3 max-w-3xl text-slate-400">
          Connect with creators, discuss stories, and collaborate on amazing projects. Your AI
          creations remain private while communities are open for all.
        </p>
      </div>

      <div className="rounded-xl border border-blue-700/20 bg-blue-950/20 p-4">
        <p className="inline-flex items-center gap-2 text-base font-semibold text-slate-200">
          <span className="inline-flex rounded-lg bg-blue-500/20 p-2 text-blue-300">
            <Lock size={16} />
          </span>
          Your Creations Stay Private
        </p>
        <p className="mt-2 text-sm text-slate-400">
          While communities are public for discussions and collaboration, your private AI model,
          uploaded content, and generated outputs remain completely private.
        </p>
      </div>

      <div className="mx-auto w-full max-w-3xl space-y-4">
        <label className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-slate-400">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search communities..."
            className="w-full bg-transparent text-sm text-slate-200 outline-none placeholder:text-slate-500"
          />
        </label>

        <div className="flex flex-wrap justify-center gap-2">
          {primaryFilters.map((filter, index) => (
            <button
              key={filter}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs ${
                index === 0
                  ? 'border-blue-500 bg-blue-500 text-white'
                  : 'border-slate-700 bg-slate-900 text-slate-300'
              }`}
            >
              <Sparkles size={12} />
              {filter}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {topicTags.map((tag) => (
            <button
              key={tag}
              className="rounded-full border border-slate-800 bg-slate-900/70 px-2.5 py-1 text-[11px] text-slate-400"
            >
              {tag}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
