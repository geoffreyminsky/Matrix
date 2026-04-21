import { ArrowRight } from 'lucide-react'

export function CtaSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-24 pt-10 md:px-8">
      <div className="rounded-3xl border border-slate-800 bg-[radial-gradient(circle_at_20%_20%,rgba(37,99,235,.25),transparent_50%),#0b1220] px-6 py-16 text-center">
        <h2 className="text-5xl font-bold tracking-tight text-white">
          Ready to Build with <span className="text-blue-400">Matrix</span>?
        </h2>
        <p className="mx-auto mt-4 max-w-3xl text-slate-300">
          Transform your stories into films with your own characters and complete creative control.
        </p>
        <button className="mt-7 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-500 to-emerald-400 px-8 py-3 font-semibold text-white">
          Get Started Free
          <ArrowRight size={16} />
        </button>
      </div>
    </section>
  )
}
