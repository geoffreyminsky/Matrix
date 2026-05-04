import { useState } from 'react'
import { WandSparkles } from 'lucide-react'
import { ShellCard } from '../../ShellCard'
import type { CreateFilmStudioController } from '../../../../../hooks/useCreateFilm'
import type { FrontendCharacter } from '../../../../../hooks/createFilm.types'

const languageOptions = ['english', 'hindi', 'arabic', 'french', 'portuguese', 'korean'] as const

type Props = {
  studio: CreateFilmStudioController
}

function buildCharacterVideoPrompt(characters: FrontendCharacter[], scenes: { title: string; imagePrompt: string }[]): string {
  const storyboard =
    scenes.slice(0, 5).length > 0
      ? scenes
          .slice(0, 5)
          .map((s, i) => `Scene ${i + 1} (${s.title}): ${s.imagePrompt}`)
          .join('\n')
      : ''

  const roster = characters.map((c) => `${c.name} — ${c.description || 'character'} (${c.visualStyle || 'cinematic'})`).join('\n')

  const voices = characters.map((c) => `${c.name}: voice "${c.voiceProfile}", language ${c.language}, lip-sync ${c.lipSync ? 'on' : 'off'}`).join('\n')

  return [
    'Cinematic character shot consistent with the uploaded reference images.',
    storyboard && `Storyboard / scene still descriptions:\n${storyboard}`,
    `Character roster:\n${roster}`,
    `Audio direction:\n${voices}`,
    characters.some((c) => c.lipSync) ? 'Prioritize lip-sync when dialogue is implied.' : '',
  ]
    .filter(Boolean)
    .join('\n\n')
}

export function CharacterMappingPanel({ studio }: Props) {
  const [selectedFilesByCharacter, setSelectedFilesByCharacter] = useState<Record<string, File[]>>({})
  const [busy, setBusy] = useState(false)

  if (studio.state.characters.length === 0) {
    return (
      <ShellCard>
        <h3 className="text-lg font-semibold">Character Mapping</h3>
        <p className="mt-3 text-sm text-slate-400">
          Extract characters from the <strong className="text-slate-300">Story Text</strong> tab first. OpenAI also splits your story into scenes with image prompts.
        </p>
      </ShellCard>
    )
  }

  const eachHasAsset = studio.state.characters.every(
    (c) => c.assets.length > 0 || (selectedFilesByCharacter[c.id]?.length ?? 0) > 0,
  )

  async function resolveCharactersWithUploads(): Promise<FrontendCharacter[]> {
    return Promise.all(
      studio.state.characters.map(async (character) => {
        const selectedFiles = selectedFilesByCharacter[character.id] || []
        if (!selectedFiles.length) return character
        const urls = await studio.uploadAssets(`characters/${character.id}`, selectedFiles, 1)
        return {
          ...character,
          assets: [...character.assets, ...urls].slice(0, 20),
        }
      }),
    )
  }

  return (
    <ShellCard>
      <h3 className="text-lg font-semibold">Character Mapping</h3>
      <p className="mt-3 text-sm text-slate-400">
        Upload up to 20 reference images or clips per character. Configure voice, language, and lip-sync, then save or generate a preview video using your OpenAI scene prompts.
      </p>
      <div className="mt-4 space-y-4">
        {studio.state.characters.map((character) => (
          <div key={character.id} className="rounded-lg border border-slate-700 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-medium text-slate-100">{character.name}</h4>
              <span className="text-xs text-slate-400">{character.assets.length}/20 assets</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">{character.description}</p>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              <input
                value={character.voiceProfile}
                onChange={(event) => studio.updateCharacter(character.id, { voiceProfile: event.target.value })}
                placeholder="Voice profile"
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none"
              />
              <select
                value={character.language}
                onChange={(event) =>
                  studio.updateCharacter(character.id, { language: event.target.value as typeof character.language })
                }
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none"
              >
                {languageOptions.map((language) => (
                  <option key={language} value={language}>
                    {language}
                  </option>
                ))}
              </select>
              <label className="inline-flex items-center gap-2 text-sm text-slate-200">
                <input
                  type="checkbox"
                  checked={character.lipSync}
                  onChange={(event) => studio.updateCharacter(character.id, { lipSync: event.target.checked })}
                />
                Lip-sync
              </label>
            </div>
            <div className="mt-3">
              <input
                type="file"
                multiple
                accept="image/*,video/*"
                onChange={(event) => {
                  const fileList = event.target.files
                  if (!fileList?.length) return
                  const selected = Array.from(fileList)
                  setSelectedFilesByCharacter((current) => ({
                    ...current,
                    [character.id]: selected,
                  }))
                }}
                className="block w-full text-xs text-slate-400 file:mr-3 file:rounded-md file:border file:border-slate-700 file:bg-slate-900 file:px-2 file:py-1 file:text-slate-300"
              />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy || studio.state.characters.length === 0}
          onClick={() => {
            void (async () => {
              setBusy(true)
              try {
                const nextCharacters = await resolveCharactersWithUploads()
                nextCharacters.forEach((character) => {
                  studio.updateCharacter(character.id, { assets: character.assets })
                })
                setSelectedFilesByCharacter({})
                await studio.saveCharacterMapping(nextCharacters)
              } finally {
                setBusy(false)
              }
            })()
          }}
          className="rounded-lg border border-blue-500 px-4 py-2 text-sm text-blue-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Save Character Mapping
        </button>
        <button
          type="button"
          disabled={busy || !eachHasAsset}
          onClick={() => {
            void (async () => {
              setBusy(true)
              try {
                const nextCharacters = await resolveCharactersWithUploads()
                nextCharacters.forEach((character) => {
                  studio.updateCharacter(character.id, { assets: character.assets })
                })
                setSelectedFilesByCharacter({})
                await studio.saveCharacterMapping(nextCharacters)

                const urls = nextCharacters.flatMap((c) => c.assets)
                if (!urls.length) return

                const prompt = buildCharacterVideoPrompt(nextCharacters, studio.state.scenes)
                await studio.createVideoOutputFromAssets({
                  prompt,
                  assets: urls.slice(0, 20),
                  durationSeconds: 8,
                  style: 'cinematic',
                  lipSync: nextCharacters.some((c) => c.lipSync),
                  language: nextCharacters[0]?.language ?? 'english',
                  voiceProfile: nextCharacters[0]?.voiceProfile ?? 'neutral',
                })
              } finally {
                setBusy(false)
              }
            })()
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          <WandSparkles size={14} />
          Generate Video
        </button>
      </div>
      {!eachHasAsset ? (
        <p className="mt-2 text-xs text-amber-400">Upload at least one asset for every character before generating.</p>
      ) : null}
    </ShellCard>
  )
}
