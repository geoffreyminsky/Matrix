import { ShieldAlert, Star, TrendingUp, UserPlus, Users } from 'lucide-react'
import { creators, guidelines, platformStats, trendingList } from '../data'

export function CommunitiesSidebar() {
  return (
    <aside className="space-y-4">
      <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <h3 className="inline-flex items-center gap-2 text-lg font-semibold text-slate-100">
          <TrendingUp size={16} className="text-blue-400" />
          Trending Communities
        </h3>
        <ul className="mt-3 space-y-2">
          {trendingList.map((item) => (
            <li key={item.rank} className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
              <p className="text-sm font-semibold text-blue-300">{item.rank}</p>
              <p className="mt-0.5 text-sm font-medium text-slate-100">{item.title}</p>
              <p className="mt-1 text-xs text-slate-500">{item.meta}</p>
              <button className="mt-2 inline-flex items-center gap-1 text-xs text-amber-400">
                <Star size={12} />
                Follow
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <h3 className="inline-flex items-center gap-2 text-lg font-semibold text-slate-100">
          <Users size={16} className="text-blue-400" />
          Suggested Creators
        </h3>
        <ul className="mt-3 space-y-3">
          {creators.map((creator) => (
            <li key={creator.id} className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-100">{creator.name}</p>
                  <p className="text-xs text-slate-400">{creator.handle}</p>
                </div>
                <button className="rounded-md bg-blue-500 p-1.5 text-white">
                  <UserPlus size={12} />
                </button>
              </div>
              <p className="mt-2 text-xs text-slate-500">{creator.description}</p>
              <p className="mt-2 text-xs text-slate-500">
                {creator.followers} followers · {creator.posts} posts
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <h3 className="text-lg font-semibold text-slate-100">Platform Stats</h3>
        <div className="mt-3 space-y-2">
          {platformStats.map((item) => (
            <div key={item.label} className="flex items-center justify-between text-sm text-slate-400">
              <span>{item.label}</span>
              <span className="font-semibold text-slate-200">{item.value}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-900/15 p-3 text-xs text-amber-100/90">
          <p className="inline-flex items-center gap-2 font-semibold text-amber-300">
            <ShieldAlert size={14} />
            Guidelines
          </p>
          <ul className="mt-2 space-y-1.5 text-[11px] leading-relaxed">
            {guidelines.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </div>
      </section>
    </aside>
  )
}
