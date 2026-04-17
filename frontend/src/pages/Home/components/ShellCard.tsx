import type { ReactNode } from 'react'

type ShellCardProps = {
  children: ReactNode
}

export function ShellCard({ children }: ShellCardProps) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-[0_0_30px_rgba(4,10,20,.35)]">
      {children}
    </div>
  )
}
