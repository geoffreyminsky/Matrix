type Props = {
  status: string
  outputUrl?: string
  tone: 'idle' | 'working' | 'success' | 'error'
}

const TONE_CLASS: Record<Props['tone'], string> = {
  idle: 'text-slate-300 border-slate-700',
  working: 'text-blue-300 border-blue-700/70',
  success: 'text-emerald-300 border-emerald-700/70',
  error: 'text-rose-300 border-rose-700/70',
}

export function CreateFilmFooterBar({ status, outputUrl, tone }: Props) {
  return (
    <div className={`rounded-lg border px-3 py-2 text-sm ${TONE_CLASS[tone]}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium">Status:</span>
        <span>{status}</span>
        {outputUrl ? (
          <>
            <a
              href={outputUrl}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2 hover:opacity-90"
            >
              {outputUrl}
            </a>
            <a
              href={outputUrl}
              download
              className="rounded-md border border-current px-2 py-0.5 text-xs hover:opacity-90"
            >
              Download
            </a>
          </>
        ) : null}
      </div>
    </div>
  )
}

