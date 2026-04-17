import { privacyCards } from '../data'
import { SectionHeading } from './SectionHeading'
import { ShellCard } from './ShellCard'
import { Eye, Lock, ShieldCheck, TriangleAlert } from 'lucide-react'

const privacyIcons = [ShieldCheck, Lock, Eye]

export function PrivacySection() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 md:px-8">
      <SectionHeading
        title="Privacy by Design"
        subtitle="Built from the ground up with privacy and originality at its core"
      />
      <div className="grid gap-4 md:grid-cols-3">
        {privacyCards.map((card, index) => {
          const Icon = privacyIcons[index] || ShieldCheck

          return (
            <ShellCard key={card.title}>
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/20 text-blue-300">
              <Icon size={18} />
            </div>
            <h3 className="text-xl font-semibold text-white">{card.title}</h3>
            <p className="mt-2 text-sm text-slate-400">{card.description}</p>
            </ShellCard>
          )
        })}
      </div>
      <div className="mt-8 rounded-2xl border border-amber-500/20 bg-amber-900/15 px-5 py-4 text-sm text-amber-200">
        <p className="inline-flex items-center gap-2 font-semibold">
          <TriangleAlert size={16} />
          Guidelines
        </p>
        <p className="mt-1 text-amber-100/80">
          Use only original content or content you have permission to use.
        </p>
      </div>
    </section>
  )
}
