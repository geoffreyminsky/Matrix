type SectionHeadingProps = {
  title: string
  subtitle: string
}

export function SectionHeading({ title, subtitle }: SectionHeadingProps) {
  return (
    <header className="mb-1 text-center">
      <h2 className="text-4xl font-bold tracking-tight text-white">{title}</h2>
      <p className="mt-3 text-sm text-slate-400">{subtitle}</p>
    </header>
  )
}
