import { CalendarDays, MessageSquareText, TrendingUp, UserPlus, Users } from 'lucide-react'
import { communityItems } from '../data'

export function CommunitiesMainGrid() {
  return (
    <section className="space-y-4">
      <header className="flex items-center justify-between">
        <h2 className="inline-flex items-center gap-2 text-2xl font-semibold text-slate-100">
          <TrendingUp size={18} className="text-blue-400" />
          Trending Communities
        </h2>
        <p className="text-xs text-slate-500">3 communities</p>
      </header>

      <div className="grid gap-4 xl:grid-cols-3">
        {communityItems.map((item) => (
          <article
            key={item.id}
            className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 shadow-[0_0_20px_rgba(5,12,25,.2)]"
          >
            <div className="mb-3 flex items-center justify-between text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2 py-1">
                {item.topic}
              </span>
              <span className="inline-flex items-center gap-1">
                <CalendarDays size={12} />
                {item.date}
              </span>
            </div>

            <h3 className="text-2xl font-semibold text-slate-100">{item.title}</h3>
            <p className="mt-2 text-sm text-slate-400">{item.subtitle}</p>

            <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
              <span className="rounded-full border border-slate-700 px-2 py-1">{item.category}</span>
            </div>

            <div className="mt-4 flex items-center gap-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <MessageSquareText size={12} />
                {item.posts} posts
              </span>
              <span className="inline-flex items-center gap-1">
                <Users size={12} />
                {item.members}
              </span>
            </div>

            <button className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-400">
              <UserPlus size={14} />
              Join Community
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}
