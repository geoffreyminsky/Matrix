import { BookOpenText, Image, Users } from 'lucide-react'

const tabs = [
  { label: 'Story Text', icon: BookOpenText, isActive: true },
  { label: 'Backgrounds', icon: Image, isActive: false },
  { label: 'Characters', icon: Users, isActive: false },
]

export function CreateFilmTabs() {
  return (
    <div className="mb-5 flex gap-2 text-sm">
      {tabs.map((tab) => (
        <button
          key={tab.label}
          type="button"
          className={`inline-flex items-center gap-1 rounded-lg px-4 py-2 ${
            tab.isActive
              ? 'bg-blue-500 font-medium text-white'
              : 'border border-slate-700 text-slate-300'
          }`}
        >
          <tab.icon size={14} />
          {tab.label}
        </button>
      ))}
    </div>
  )
}
