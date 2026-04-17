import { studioTools } from '../data'

export function EditPanel() {
  return (
    <div className="mt-6 grid gap-4 md:grid-cols-3">
      {studioTools.map((tool) => (
        <article
          key={tool.title}
          className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 shadow-[0_0_20px_rgba(5,12,25,.2)]"
        >
          <span className="inline-flex rounded-lg bg-blue-500/20 p-2 text-blue-300">
            <tool.Icon size={18} />
          </span>
          <h2 className="mt-4 text-3xl font-semibold text-slate-100">{tool.title}</h2>
          <p className="mt-2 text-base text-slate-400">{tool.description}</p>
        </article>
      ))}
    </div>
  )
}
