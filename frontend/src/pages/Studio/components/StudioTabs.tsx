import { studioTabs, type StudioTabId } from '../data'

type StudioTabsProps = {
  activeTab: StudioTabId
  onChange: (tab: StudioTabId) => void
}

export function StudioTabs({ activeTab, onChange }: StudioTabsProps) {
  return (
    <div className="mt-6 flex justify-center">
      <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1 text-sm">
        {studioTabs.map((tab) => {
          const isActive = activeTab === tab.id

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-8 py-2 transition ${
                isActive ? 'bg-slate-800 text-slate-100' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <tab.Icon size={13} />
              {tab.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
