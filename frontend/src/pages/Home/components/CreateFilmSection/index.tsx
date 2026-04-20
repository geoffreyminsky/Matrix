import { SectionHeading } from '../SectionHeading'
import {
  CharacterMappingPanel,
  BackgroundMappingPanel,
  ExpressionMappingPanel,
  RemixVideosPanel,
  StoryUploadPanel,
  VideoOutputPanel,
} from './components'

export function CreateFilmSection() {
  return (
    <section id="create-film-section" className="mx-auto max-w-6xl space-y-10 px-4 md:px-8">
      <SectionHeading
        title="Create Your Film"
        subtitle="Upload your story, backgrounds, and characters to generate cohesive video content"
      />
      <div className="space-y-6">
        <StoryUploadPanel />
        <CharacterMappingPanel />
        <BackgroundMappingPanel />
        <ExpressionMappingPanel />
        <RemixVideosPanel />
        <VideoOutputPanel />
      </div>
    </section>
  )
}
