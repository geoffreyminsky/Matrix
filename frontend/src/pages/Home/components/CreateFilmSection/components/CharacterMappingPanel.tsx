import { ShellCard } from '../../ShellCard'

const mappingFeatures = [
  'Matches characters to assigned images',
  'Supports multiple characters per scene',
  'Supports character-specific voice profiles',
]

export function CharacterMappingPanel() {
  return (
    <ShellCard>
      <h3 className="text-lg font-semibold">Character Mapping</h3>
      <p className="mt-3 text-sm text-slate-400">
        Automatically detect character names, map images, and preserve continuity across scenes.
      </p>
      <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-300">
        {mappingFeatures.map((feature) => (
          <li key={feature}>{feature}</li>
        ))}
      </ul>
    </ShellCard>
  )
}
