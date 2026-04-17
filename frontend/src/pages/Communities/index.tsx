import { Play } from 'lucide-react'
import { CommunitiesHero } from './components/CommunitiesHero'
import { CommunitiesMainGrid } from './components/CommunitiesMainGrid'
import { CommunitiesSidebar } from './components/CommunitiesSidebar'

export function CommunitiesPage() {
  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 pb-28 pt-8 md:px-8">
      <CommunitiesHero />

      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <CommunitiesMainGrid />
        <CommunitiesSidebar />
      </div>

      <div className="flex justify-center">
        <button className="inline-flex items-center gap-2 rounded-lg bg-blue-500 px-7 py-3 text-sm font-semibold text-white transition hover:bg-blue-400">
          <Play size={14} />
          Start Creating
        </button>
      </div>
    </section>
  )
}
