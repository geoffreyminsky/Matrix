import { channels, schedulingDescription } from '../data'

export function BroadcastPanel() {
  return (
    <div className="mt-6 space-y-4">
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
        <h2 className="text-3xl font-semibold text-slate-100">Distribution Channels</h2>
        <div className="mt-4 grid gap-2 md:grid-cols-5">
          {channels.map((channel) => (
            <article
              key={channel.name}
              className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-800/60 px-3 py-2"
            >
              <p className="text-sm text-slate-200">{channel.name}</p>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                  channel.status === 'Connected'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-blue-500/20 text-blue-300'
                }`}
              >
                {channel.status}
              </span>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
        <h2 className="text-3xl font-semibold text-slate-100">Scheduling</h2>
        <p className="mt-2 text-sm text-slate-400">{schedulingDescription}</p>
        <button className="mt-4 rounded-lg bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-400">
          Create Schedule
        </button>
      </section>
    </div>
  )
}
