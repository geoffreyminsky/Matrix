import { useState } from 'react'
import { ShellCard } from '../../ShellCard'
import type { CreateFilmStudioController } from '../../../../../hooks/useCreateFilm'

const languageOptions = ['english', 'hindi', 'arabic', 'french', 'portuguese', 'korean'] as const

type Props = {
  studio: CreateFilmStudioController
}

export function CharacterMappingPanel({ studio }: Props) {
  const [selectedFilesByCharacter, setSelectedFilesByCharacter] = useState<Record<string, File[]>>({})

  if (studio.state.characters.length === 0) {
    return (
      <ShellCard>
        <h3 className="text-lg font-semibold">Character Mapping</h3>
        <p className="mt-3 text-sm text-slate-400">Extract characters from your story first to start mapping.</p>
      </ShellCard>
    )
  }

  return (
    <ShellCard>
      <h3 className="text-lg font-semibold">Character Mapping</h3>
      <p className="mt-3 text-sm text-slate-400">
        Assign up to 20 assets per character and configure voice, language, and lip-sync.
      </p>
      <div className="mt-4 space-y-4">
        {studio.state.characters.map((character) => (
          <div key={character.id} className="rounded-lg border border-slate-700 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-medium text-slate-100">{character.name}</h4>
              <span className="text-xs text-slate-400">{character.assets.length}/20 assets</span>
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              <input
                value={character.voiceProfile}
                onChange={(event) => studio.updateCharacter(character.id, { voiceProfile: event.target.value })}
                placeholder="Voice profile"
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none"
              />
              <select
                value={character.language}
                onChange={(event) => studio.updateCharacter(character.id, { language: event.target.value as typeof character.language })}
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
      <button
        type="button"
        onClick={() => {
          void (async () => {
            const nextCharacters = await Promise.all(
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

            nextCharacters.forEach((character) => {
              studio.updateCharacter(character.id, { assets: character.assets })
            })
            void studio.saveCharacterMapping(nextCharacters)
          })()
        }}
        className="mt-4 rounded-lg border border-blue-500 px-4 py-2 text-sm text-blue-300 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={
          !studio.state.characters.some(
            (character) => character.assets.length > 0 || (selectedFilesByCharacter[character.id]?.length ?? 0) > 0,
          )
        }
      >
        Save Character Mapping
      </button>
    </ShellCard>
  )
}
