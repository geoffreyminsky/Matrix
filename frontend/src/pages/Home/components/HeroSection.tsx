import { ArrowRight, Film, ShieldCheck, Sparkles, Users } from 'lucide-react'

export function HeroSection() {
  const handleGetStartedClick = () => {
    const howItWorksSection = document.getElementById('how-it-works-section')
    howItWorksSection?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section className="mx-auto max-w-6xl px-4 pb-20 pt-16 text-center md:px-8 md:pt-24">
      <span className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/80 px-4 py-2 text-xs text-slate-300">
        <Sparkles size={12} className="text-blue-400" />
        Story-to-Film with Character Mapping
      </span>
      <h1 className="mt-6 text-5xl font-bold leading-tight tracking-tight text-white md:text-7xl">
        Your Stories.
        <br />
        <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
          Your Characters.
        </span>
      </h1>
      <p className="mx-auto mt-6 max-w-3xl text-lg text-slate-300">
        Transform ideas into films and video games using your own characters, images, and
        backgrounds. Start franchising, licensing, and broadcasting your creations.
      </p>
      <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleGetStartedClick}
          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-500 to-emerald-400 px-8 py-3 text-sm font-semibold text-white transition-transform duration-200 hover:scale-105 hover:shadow-lg hover:from-blue-600 hover:to-emerald-500 cursor-pointer"
        >
          Get Started
          <ArrowRight size={14} />
        </button>
        <button
          type="button"
          onClick={handleGetStartedClick}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-8 py-3 text-sm font-semibold text-slate-100 transition-colors duration-200 hover:bg-slate-800 hover:border-blue-400 hover:text-blue-300"
        >
          <Film size={14} />
          See How It Works
        </button>
   
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300">
        <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900/80 px-3 py-2">
          <ShieldCheck size={12} className="text-blue-400" />
          Your Content Only
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900/80 px-3 py-2">
          <Users size={12} className="text-blue-400" />
          Character Mapping
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900/80 px-3 py-2">
          <Film size={12} className="text-blue-400" />
          Cohesive Videos
        </span>
      </div>
    </section>
  )
}
