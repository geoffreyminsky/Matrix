type Props = {
  status: string
  tone: 'idle' | 'working' | 'success' | 'error'
}

const TONE_CLASS: Record<Props['tone'], string> = {
  idle: 'text-slate-300 border-slate-700',
  working: 'text-blue-300 border-blue-700/70',
  success: 'text-emerald-300 border-emerald-700/70',
  error: 'text-rose-300 border-rose-700/70',
}

export function CreateFilmFooterBar({ status, tone }: Props) {
  return (
    <div className={`rounded-lg border px-3 py-2 text-sm ${TONE_CLASS[tone]}`}>
      <span className="font-medium">Status:</span> {status}
    </div>
  )
}

