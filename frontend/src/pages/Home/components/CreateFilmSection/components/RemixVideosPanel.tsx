import { useState } from 'react'
import { Save, Shuffle, Upload } from 'lucide-react'
import { ShellCard } from '../../ShellCard'
import type { CreateFilmStudioController } from '../../../../../hooks/useCreateFilm'

type Props = {
  studio: CreateFilmStudioController
}

const languageOptions = ['english', 'hindi', 'arabic', 'french', 'portuguese', 'korean'] as const

export function RemixVideosPanel({ studio }: Props) {
  const [files, setFiles] = useState<File[]>([])
  const [prompt, setPrompt] = useState('')
  const [age, setAge] = useState('adult')
  const [tone, setTone] = useState('neutral')
  const [accent, setAccent] = useState('neutral')
  const [language, setLanguage] = useState<(typeof languageOptions)[number]>('english')
  const [lipSync, setLipSync] = useState(false)

  return (
    <ShellCard>
      <h3 className="inline-flex items-center gap-2 text-xl font-semibold text-white">
        <Shuffle size={18} className="text-blue-400" />
        Remix Videos
      </h3>
      <p className="mt-2 text-sm text-slate-400">
        Combine clips and tune language, voice, and lip-sync options in one pass.
      </p>
      <div className="mt-4 rounded-lg border border-dashed border-slate-700 bg-slate-950/70 p-6 text-center text-sm text-slate-400">
        <Upload size={18} className="mx-auto mb-2 text-slate-500" />
        Upload videos to remix (2-20 files)
        <input
          type="file"
          multiple
          accept="video/*"
          onChange={(event) => setFiles(Array.from(event.target.files || []))}
          className="mx-auto mt-3 block text-xs text-slate-400 file:mr-3 file:rounded-md file:border file:border-slate-700 file:bg-slate-900 file:px-2 file:py-1 file:text-slate-300"
        />
      </div>
      <textarea
        rows={3}
        placeholder="Describe how you want to remix the videos..."
        value={prompt}
        onChange={(event) => setPrompt(event.target.value)}
        className="mt-4 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none"
      />
      <div className="mt-3 grid gap-2 md:grid-cols-4">
        <input value={age} onChange={(event) => setAge(event.target.value)} placeholder="Age" className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-xs text-slate-200 outline-none" />
        <input value={tone} onChange={(event) => setTone(event.target.value)} placeholder="Tone" className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-xs text-slate-200 outline-none" />
        <input value={accent} onChange={(event) => setAccent(event.target.value)} placeholder="Accent" className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-xs text-slate-200 outline-none" />
        <select value={language} onChange={(event) => setLanguage(event.target.value as (typeof languageOptions)[number])} className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-xs text-slate-200 outline-none">
          {languageOptions.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>
      <label className="mt-2 inline-flex items-center gap-2 text-xs text-slate-300">
        <input type="checkbox" checked={lipSync} onChange={(event) => setLipSync(event.target.checked)} />
        Enable Lip Sync
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            void studio.createRemix(
              {
                prompt,
                age,
                tone,
                accent,
                language,
                lipSync,
              },
              files,
            )
          }}
          className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-2 text-sm font-medium text-white"
        >
          <Shuffle size={14} />
          Remix Videos
        </button>
        <button
          type="button"
          onClick={() => {
            void studio.createRemix(
              {
                prompt,
                age,
                tone,
                accent,
                language,
                lipSync,
              },
              files,
            )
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
