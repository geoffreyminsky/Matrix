import { InputField } from '../../../components/ui/InputField'
import { PrimaryButton } from '../../../components/ui/PrimaryButton'
import { TextAreaField } from '../../../components/ui/TextAreaField'

type StorySetupFormProps = {
  storyIdea: string
  onStoryIdeaChange: (value: string) => void
  openAiKey: string
  onOpenAiKeyChange: (value: string) => void
  runwayKey: string
  onRunwayKeyChange: (value: string) => void
  onGeneratePlan: () => void
  isBusy: boolean
}

export function StorySetupForm({
  storyIdea,
  onStoryIdeaChange,
  openAiKey,
  onOpenAiKeyChange,
  runwayKey,
  onRunwayKeyChange,
  onGeneratePlan,
  isBusy,
}: StorySetupFormProps) {
  return (
    <div className="space-y-4">
      <TextAreaField
        label="Story idea"
        value={storyIdea}
        onChange={onStoryIdeaChange}
        placeholder="Example: A disgraced scientist and a street racer team up to stop a city-scale AI blackout."
        rows={5}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <InputField
          label="OpenAI API key"
          type="password"
          value={openAiKey}
          onChange={onOpenAiKeyChange}
          placeholder="sk-..."
        />
        <InputField
          label="Runway API key"
          type="password"
          value={runwayKey}
          onChange={onRunwayKeyChange}
          placeholder="key_..."
        />
      </div>
      <PrimaryButton onClick={onGeneratePlan} disabled={isBusy}>
        Build Story Blueprint
      </PrimaryButton>
    </div>
  )
}
