import { useState } from 'react'
import { FolderOpen, Play, Save, Upload } from 'lucide-react'
import { ShellCard } from '../../ShellCard'
import type { CreateFilmStudioController } from '../../../../../hooks/useCreateFilm'

type Props = {
  studio: CreateFilmStudioController
}

const languageOptions = ['english', 'hindi', 'arabic', 'french', 'portuguese', 'korean'] as const

export function VideoOutputPanel({ studio }: Props) {
  const [files, setFiles] = useState<File[]>([])
  const [prompt, setPrompt] = useState('')
  const [durationSeconds, setDurationSeconds] = useState(8)
  const [style, setStyle] = useState('cinematic')
  const [voiceProfile, setVoiceProfile] = useState('neutral')
  const [language, setLanguage] = useState<(typeof languageOptions)[number]>('english')
  const [lipSync, setLipSync] = useState(false)

  return (
    <ShellCard>
      <h3 className="inline-flex items-center gap-2 text-xl font-semibold text-white">
        <Play size={18} className="text-blue-400" />
        Video Output
      </h3>
      <p className="mt-2 text-sm text-slate-400">
        Preview clips, add segments, and organize final folders before exporting.
      </p>
      <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/70 p-6">
        <div className="flex min-h-40 items-center justify-center rounded-lg border border-dashed border-slate-700 text-sm text-slate-400">
          <label className="inline-flex cursor-pointer items-center gap-2">
            <Upload size={15} className="text-slate-500" />
            Upload images/videos
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              onChange={(event) => setFiles(Array.from(event.target.files || []))}
              className="hidden"
            />
          </label>
        </div>
        <div className="mt-3 grid gap-2 md:grid-cols-3">
          <input value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Generation description" className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-xs text-slate-200 outline-none" />
          <input value={style} onChange={(event) => setStyle(event.target.value)} placeholder="Style" className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-xs text-slate-200 outline-none" />
          <input value={voiceProfile} onChange={(event) => setVoiceProfile(event.target.value)} placeholder="Voice profile" className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-xs text-slate-200 outline-none" />
          <input
            type="number"
            min={2}
            max={60}
            value={durationSeconds}
            onChange={(event) => setDurationSeconds(Number(event.target.value))}
            placeholder="Duration"
            className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-xs text-slate-200 outline-none"
          />
          <select value={language} onChange={(event) => setLanguage(event.target.value as (typeof languageOptions)[number])} className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-xs text-slate-200 outline-none">
            {languageOptions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <label className="inline-flex items-center gap-2 text-xs text-slate-300">
            <input type="checkbox" checked={lipSync} onChange={(event) => setLipSync(event.target.checked)} />
            Enable Lip Sync
          </label>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300"
          >
            <FolderOpen size={12} />
            From Saved
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300"
          >
            <FolderOpen size={12} />
            Folders
          </button>
          <button
            type="button"
            onClick={() => {
              void studio.createVideoOutput(
                {
                  prompt,
                  durationSeconds,
                  style,
                  voiceProfile,
                  language,
                  lipSync,
                },
                files,
              )
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-blue-500 px-3 py-2 text-xs text-blue-300"
          >
            <Save size={12} />
            Save
          </button>
        </div>
      </div>
    </ShellCard>
  )
}
