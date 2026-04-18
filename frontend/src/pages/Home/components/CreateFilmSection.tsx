import { SectionHeading } from './SectionHeading'
import { ShellCard } from './ShellCard'
import { BookOpenText, Image, Save, UserRoundSearch, Users, WandSparkles } from 'lucide-react'

export function CreateFilmSection() {
  return (
    <section id="create-film-section" className="mx-auto max-w-6xl space-y-10 px-4 md:px-8">
      <SectionHeading
        title="Create Your Film"
        subtitle="Upload your story, backgrounds, and characters to generate cohesive video content"
      />

      <ShellCard>
        <div className="mb-5 flex gap-2 text-sm">
          <button className="inline-flex items-center gap-1 rounded-lg bg-blue-500 px-4 py-2 font-medium text-white">
            <BookOpenText size={14} />
            Story Text
          </button>
          <button className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-4 py-2 text-slate-300">
            <Image size={14} />
            Backgrounds
          </button>
          <button className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-4 py-2 text-slate-300">
            <Users size={14} />
            Characters
          </button>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <ShellCard>
            <h3 className="text-lg font-semibold">Story Text</h3>
            <textarea
              rows={6}
              placeholder="Paste or write your story here..."
              className="mt-3 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none"
            />
            <div className="mt-3 flex gap-2">
              <button className="inline-flex items-center gap-1 rounded-lg border border-blue-500 px-3 py-2 text-xs text-blue-300">
                <Save size={12} />
                Save
              </button>
              <button className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300">
                <UserRoundSearch size={12} />
                Extract Characters
              </button>
            </div>
          </ShellCard>
          <ShellCard>
            <h3 className="text-lg font-semibold">Character Mapping</h3>
            <p className="mt-3 text-sm text-slate-400">
              Automatically detect character names, map images, and preserve continuity across scenes.
            </p>
            <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-300">
              <li>Matches characters to assigned images</li>
              <li>Supports multiple characters per scene</li>
              <li>Supports character-specific voice profiles</li>
            </ul>
          </ShellCard>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-slate-400">
          <span>Story</span>
          <span>Backgrounds (0)</span>
          <span>Characters (0)</span>
          <span>Mapped (0)</span>
          <button className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-2 font-medium text-white">
            <WandSparkles size={14} />
            Generate Video
          </button>
        </div>
      </ShellCard>
    </section>
  )
}
