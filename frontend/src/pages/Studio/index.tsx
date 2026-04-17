import { Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { BroadcastPanel } from './components/BroadcastPanel'
import { EditPanel } from './components/EditPanel'
import { LicensePanel } from './components/LicensePanel'
import { StudioHero } from './components/StudioHero'
import { StudioTabs } from './components/StudioTabs'
import { type StudioTabId } from './data'

export function StudioPage() {
  const [activeTab, setActiveTab] = useState<StudioTabId>('edit')

  const panel = useMemo(() => {
    if (activeTab === 'license') return <LicensePanel />
    if (activeTab === 'broadcast') return <BroadcastPanel />
    return <EditPanel />
  }, [activeTab])

  return (
    <section className="mx-auto max-w-7xl px-4 pb-28 pt-10 md:px-8">
      <StudioHero />
      <StudioTabs activeTab={activeTab} onChange={setActiveTab} />
      {panel}

      <div className="pointer-events-none mt-12 flex justify-center">
        <Sparkles size={16} className="text-blue-400/60" />
      </div>
    </section>
  )
}
