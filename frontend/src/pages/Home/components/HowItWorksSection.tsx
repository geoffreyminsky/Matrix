import { flowSteps } from '../data'
import { SectionHeading } from './SectionHeading'
import { Clapperboard, Sparkles, Upload, WandSparkles } from 'lucide-react'

const stepIcons = [Upload, WandSparkles, Sparkles, Clapperboard]

function StepNumber({ value }: { value: string }) {
  return (
    <div className="flex min-h-28 items-center justify-center rounded-2xl border border-slate-700/80 bg-slate-900/90 text-center text-[2.5rem] font-bold leading-none text-blue-400">
      {value}
    </div>
  )
}

export function HowItWorksSection() {
  return (
    <section id="how-it-works-section" className="mx-auto max-w-6xl px-4 py-20 md:px-8">
      <SectionHeading title="How It Works" subtitle="Four simple steps to create with your private AI" />
      <div className="relative space-y-4">
        <div className="pointer-events-none absolute bottom-16 left-1/2 top-16 hidden w-px -translate-x-1/2 bg-blue-500/30 md:block" />
        {flowSteps.map((step, index) => {
          const Icon = stepIcons[index] ?? Sparkles
          const isLeftAligned = index % 2 === 0

          return (
            <div key={step.id} className="relative grid items-stretch gap-3 md:grid-cols-[88px_1fr_88px]">
              {isLeftAligned ? <StepNumber value={step.id} /> : <div aria-hidden />}

              <div className="flex min-h-28 flex-col justify-center rounded-2xl border border-slate-700/80 bg-slate-900/90 px-5 py-4 shadow-[0_0_20px_rgba(10,20,40,.2)]">
                <h3
                  className={`inline-flex w-full items-center gap-3 text-2xl font-semibold text-white ${isLeftAligned ? '' : 'justify-end text-right'}`}
                >
                  {isLeftAligned ? (
                    <>
                      <span className="inline-flex rounded-lg bg-blue-500/20 p-2 text-blue-400">
                        <Icon size={18} />
                      </span>
                      {step.title}
                    </>
                  ) : (
                    <>
                      {step.title}
                      <span className="inline-flex rounded-lg bg-blue-500/20 p-2 text-blue-400">
                        <Icon size={18} />
                      </span>
                    </>
                  )}
                </h3>
                <p className={`mt-2 text-[1.05rem] text-slate-400 ${isLeftAligned ? '' : 'text-right'}`}>
                  {step.description}
                </p>
              </div>

              {isLeftAligned ? <div aria-hidden /> : <StepNumber value={step.id} />}
            </div>
          )
        })}
      </div>
    </section>
  )
}
