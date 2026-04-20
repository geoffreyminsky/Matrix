import { SectionHeading } from '../SectionHeading'
import { ShellCard } from '../ShellCard'
import { CreateFilmFooterBar } from './CreateFilmFooterBar'
import { CreateFilmTabs } from './CreateFilmTabs'
import { CharacterMappingPanel } from './CharacterMappingPanel'
import { StoryTextPanel } from './StoryTextPanel'

export function CreateFilmSection() {
  return (
    <section id="create-film-section" className="mx-auto max-w-6xl space-y-10 px-4 md:px-8">
      <SectionHeading
        title="Create Your Film"
        subtitle="Upload your story, backgrounds, and characters to generate cohesive video content"
      />

      <ShellCard>
        <CreateFilmTabs />
        <div className="grid gap-4 md:grid-cols-2">
          <StoryTextPanel />
          <CharacterMappingPanel />
        </div>
        <CreateFilmFooterBar />
      </ShellCard>
    </section>
  )
}
