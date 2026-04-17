import type { StoryPlan } from '../types'

type StoryPlanViewProps = {
  plan: StoryPlan
}

export function StoryPlanView({ plan }: StoryPlanViewProps) {
  return (
    <div className="space-y-6">
      <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <h3 className="text-lg font-semibold text-slate-900">{plan.title}</h3>
        <p className="mt-2 text-sm text-slate-700">{plan.logline}</p>
        <p className="mt-2 text-xs font-medium uppercase tracking-wide text-slate-500">
          Tone: {plan.tone}
        </p>
      </article>

      <div>
        <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Characters</h4>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {plan.characters.map((character) => (
            <article key={character.id} className="rounded-lg border border-slate-200 p-3">
              <p className="text-base font-semibold text-slate-900">{character.name}</p>
              <p className="text-sm text-blue-700">{character.role}</p>
              <p className="mt-2 text-sm text-slate-700">{character.description}</p>
              <p className="mt-2 text-xs text-slate-500">Visual: {character.visualStyle}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
