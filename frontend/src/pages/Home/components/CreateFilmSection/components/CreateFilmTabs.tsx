import type { CreateFilmTabId } from '../../../../../hooks/createFilm.types'

const TABS: Array<{ id: CreateFilmTabId; label: string }> = [
  { id: 'story', label: 'Story Text' },
  { id: 'scene', label: 'Scene Keyframes' },
  { id: 'character', label: 'Character Mapping' },
  { id: 'background', label: 'Background Mapping' },
  { id: 'expression', label: 'Expressions Mapping' },
  { id: 'remix', label: 'Remix Videos' },
  { id: 'output', label: 'Video Output' },
]

type Props = {
  activeTab: CreateFilmTabId
  onChange: (tab: CreateFilmTabId) => void
  tabEnabled: Record<CreateFilmTabId, boolean>
}

export function CreateFilmTabs({ activeTab, onChange, tabEnabled }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {TABS.map((tab) => {
        const active = tab.id === activeTab
        const enabled = tabEnabled[tab.id]
        return (
          <button
            key={tab.id}
            type="button"
            disabled={!enabled}
            onClick={() => onChange(tab.id)}
            className={`rounded-lg border px-3 py-2 text-xs transition ${
              active
                ? 'border-blue-400 bg-blue-500/20 text-blue-200'
                : enabled
                  ? 'border-slate-700 text-slate-300 hover:border-slate-500 cursor-pointer'
                  : 'cursor-not-allowed border-slate-800 text-slate-500'
            }`}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}

