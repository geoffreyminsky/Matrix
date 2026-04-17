type StatusNoticeProps = {
  tone: 'info' | 'success' | 'error'
  title: string
  message?: string
}

const tones: Record<StatusNoticeProps['tone'], string> = {
  info: 'border-blue-200 bg-blue-50 text-blue-800',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  error: 'border-rose-200 bg-rose-50 text-rose-800',
}

export function StatusNotice({ tone, title, message }: StatusNoticeProps) {
  return (
    <div className={`rounded-lg border px-3 py-2 text-sm ${tones[tone]}`}>
      <p className="font-semibold">{title}</p>
      {message ? <p className="mt-1 whitespace-pre-wrap break-words">{message}</p> : null}
    </div>
  )
}
