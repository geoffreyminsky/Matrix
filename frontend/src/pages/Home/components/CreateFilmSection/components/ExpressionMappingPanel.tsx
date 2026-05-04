import { useState } from 'react'
import { Save, SmilePlus, Upload, WandSparkles } from 'lucide-react'
import { ShellCard } from '../../ShellCard'
import type { CreateFilmStudioController } from '../../../../../hooks/useCreateFilm'

type Props = {
  studio: CreateFilmStudioController
}

export function ExpressionMappingPanel({ studio }: Props) {
  const [characterId, setCharacterId] = useState('')
  const [title, setTitle] = useState('')
  const [dialogue, setDialogue] = useState('')
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [assets, setAssets] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const expressionPayload = [
    {
      id: `expression_${Date.now()}`,
      characterId,
      title,
      dialogue,
      assets,
    },
  ]

  async function resolveAssets() {
    if (!selectedFiles.length) return assets
    const uploadedAssets = await studio.uploadAssets('expressions', selectedFiles, 1)
    setAssets(uploadedAssets)
    setSelectedFiles([])
    return uploadedAssets
  }

  return (
    <ShellCard>
      <h3 className="inline-flex items-center gap-2 text-xl font-semibold text-white">
        <SmilePlus size={18} className="text-blue-400" />
        Expression Mapping
      </h3>
      <p className="mt-2 text-sm text-slate-400">
        Map expressions and dialogue to characters for lip-sync and emotional continuity.
      </p>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <select
          value={characterId}
          onChange={(event) => setCharacterId(event.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none"
        >
          <option value="">Select character</option>
          {studio.state.characters.map((character) => (
            <option key={character.id} value={character.id}>
              {character.name}
            </option>
          ))}
        </select>
        <input
          placeholder="Expression title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none"
        />
      </div>
      <input
        placeholder='Dialogue (use "Dialogue:" prefix for lip-sync)'
        value={dialogue}
        onChange={(event) => setDialogue(event.target.value)}
        className="mt-3 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none"
      />
      <div className="mt-3 rounded-lg border border-dashed border-slate-700 bg-slate-950/70 p-4 text-center text-sm text-slate-400">
        <Upload size={16} className="mx-auto mb-2 text-slate-500" />
        Upload expression reference files
        <input
          type="file"
          multiple
          accept="image/*,video/*"
          onChange={(event) => setSelectedFiles(Array.from(event.target.files || []))}
          className="mx-auto mt-2 block text-xs text-slate-400 file:mr-3 file:rounded-md file:border file:border-slate-700 file:bg-slate-900 file:px-2 file:py-1 file:text-slate-300"
        />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            if (!characterId || !title || isSubmitting) return
            void (async () => {
              setIsSubmitting(true)
              try {
                const uploadedAssets = await resolveAssets()
                await studio.saveExpressionMapping([
                  {
                    ...expressionPayload[0],
                    assets: uploadedAssets,
                  },
                ])
              } catch {
                // Errors are handled in studio state/status.
              } finally {
                setIsSubmitting(false)
              }
            })()
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-blue-500 px-3 py-2 text-xs text-blue-300"
          disabled={!characterId || !title || isSubmitting}
        >
          <Save size={12} />
          Save Settings
        </button>
        <button
          type="button"
          onClick={() => {
            if (!characterId || !title || isSubmitting) return
            void (async () => {
              setIsSubmitting(true)
              try {
                const uploadedAssets = await resolveAssets()
                const dialogueLine =
                  dialogue.trim() === ''
                    ? ''
                    : dialogue.trim().toLowerCase().startsWith('dialogue:')
                      ? dialogue.trim()
                      : `Dialogue: ${dialogue.trim()}`
                const sceneMood = studio.state.scenes[0]?.imagePrompt
                const prompt = [
                  `Expression "${title}" for the selected character.`,
                  'Match uploaded expression references closely.',
                  dialogueLine,
                  sceneMood && `Overall scene mood / lighting reference: ${sceneMood}`,
                  'Use double-quoted expression titles in narration cues when helpful.',
                ]
                  .filter(Boolean)
                  .join('\n')
                await studio.saveExpressionMapping([
                  {
                    ...expressionPayload[0],
                    assets: uploadedAssets,
                  },
                ])
                await studio.createVideoOutputFromAssets({
                  prompt,
                  assets: uploadedAssets,
                  lipSync: Boolean(dialogue.trim()),
                })
              } catch {
                // Errors are handled in studio state/status.
              } finally {
                setIsSubmitting(false)
              }
            })()
          }}
          className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-blue-600 to-emerald-500 px-3 py-2 text-xs font-medium text-white"
          disabled={!characterId || !title || isSubmitting}
        >
          <WandSparkles size={12} />
          Generate Video
        </button>
      </div>
    </ShellCard>
  )
}
