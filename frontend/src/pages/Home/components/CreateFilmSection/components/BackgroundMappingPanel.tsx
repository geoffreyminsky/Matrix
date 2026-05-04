import { useState } from 'react'
import { Image, Save, Upload, WandSparkles } from 'lucide-react'
import { ShellCard } from '../../ShellCard'
import type { CreateFilmStudioController } from '../../../../../hooks/useCreateFilm'

type Props = {
  studio: CreateFilmStudioController
}

const ROW_ID = 'background_panel'

export function BackgroundMappingPanel({ studio }: Props) {
  const [description, setDescription] = useState('')
  const [includeCharacter, setIncludeCharacter] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [assets, setAssets] = useState<string[]>([])

  function buildPrompt(uploadedAssets: string[]): string {
    const sceneHint = studio.state.scenes
      .slice(0, 3)
      .map((s) => `${s.title}: ${s.imagePrompt}`)
      .join('\n')
    const baseDesc = description.trim() || 'Generate a cinematic background sequence.'
    let prompt =
      sceneHint.length > 0 ? `${baseDesc}\n\nStory scene visuals (OpenAI):\n${sceneHint}` : baseDesc
    prompt += includeCharacter
      ? '\n\nInclude recognizable characters from the story naturally in this environment.'
      : '\n\nFocus on environment and atmosphere; keep characters minimal unless references show otherwise.'
    if (uploadedAssets.length) {
      prompt += '\n\nHonor the texture, palette, and geometry of the uploaded reference media.'
    }
    return prompt
  }

  return (
    <ShellCard>
      <h3 className="inline-flex items-center gap-2 text-xl font-semibold text-white">
        <Image size={18} className="text-blue-400" />
        Background Mapping
      </h3>
      <p className="mt-2 text-sm text-slate-400">
        Upload background images or videos (up to 20). Scene image prompts from your story are merged into the generation description when available.
      </p>
      <div className="mt-4 rounded-lg border border-dashed border-slate-700 bg-slate-950/70 p-6 text-center text-sm text-slate-400">
        <Upload size={18} className="mx-auto mb-2 text-slate-500" />
        Upload background assets (up to 20 files)
        <input
          type="file"
          multiple
          accept="image/*,video/*"
          onChange={(event) => setSelectedFiles(Array.from(event.target.files || []))}
          className="mx-auto mt-3 block text-xs text-slate-400 file:mr-3 file:rounded-md file:border file:border-slate-700 file:bg-slate-900 file:px-2 file:py-1 file:text-slate-300"
        />
      </div>
      <label className="mt-3 inline-flex items-center gap-2 text-sm text-slate-300">
        <input type="checkbox" checked={includeCharacter} onChange={(event) => setIncludeCharacter(event.target.checked)} />
        Include character
      </label>
      <textarea
        rows={4}
        placeholder="Describe what should happen in the background..."
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        className="mt-4 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none"
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            void (async () => {
              const uploadedAssets = selectedFiles.length ? await studio.uploadAssets('backgrounds', selectedFiles, 1) : assets
              setAssets(uploadedAssets)
              const prompt = buildPrompt(uploadedAssets)
              await studio.saveBackgroundMapping([
                {
                  id: ROW_ID,
                  includeCharacter,
                  description,
                  assets: uploadedAssets,
                },
              ])
              await studio.createVideoOutputFromAssets({
                prompt,
                assets: uploadedAssets,
                lipSync: false,
              })
            })()
          }}
          className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-2 text-sm font-medium text-white"
        >
          <WandSparkles size={14} />
          Generate Video
        </button>
        <button
          type="button"
          onClick={() => {
            void (async () => {
              const uploadedAssets = selectedFiles.length ? await studio.uploadAssets('backgrounds', selectedFiles, 1) : assets
              setAssets(uploadedAssets)
              await studio.saveBackgroundMapping([
                {
                  id: ROW_ID,
                  includeCharacter,
                  description,
                  assets: uploadedAssets,
                },
              ])
            })()
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-blue-500 px-4 py-2 text-sm text-blue-300"
        >
          <Save size={14} />
          Save
        </button>
      </div>
    </ShellCard>
  )
}
