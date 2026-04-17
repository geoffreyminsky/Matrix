import { CreateFilmSection } from './components/CreateFilmSection'
import { CtaSection } from './components/CtaSection'
import { HeroSection } from './components/HeroSection'
import { HowItWorksSection } from './components/HowItWorksSection'
import { PrivacySection } from './components/PrivacySection'
import { StudioBlocksSection } from './components/StudioBlocksSection'

export function HomePage() {
  return (
    <div className="bg-[radial-gradient(circle_at_top,rgba(37,99,235,.25),transparent_45%),radial-gradient(circle_at_55%_20%,rgba(16,185,129,.12),transparent_40%),#020617]">
      <HeroSection />
      <PrivacySection />
      <HowItWorksSection />
      <CreateFilmSection />
      <StudioBlocksSection />
      <CtaSection />
    </div>
  )
}
