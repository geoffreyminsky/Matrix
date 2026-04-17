export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-slate-500 md:flex-row md:items-center md:justify-between md:px-8">
        <p>© {new Date().getFullYear()} Matrix. All rights reserved.</p>
        <p>Story-to-film platform for creators and teams.</p>
      </div>
    </footer>
  )
}
