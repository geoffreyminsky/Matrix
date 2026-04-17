import { FileText, Mail, Shield } from 'lucide-react'

export function Footer() {
  return (
    <footer className="fixed bottom-0 left-0 w-full border-t border-slate-800/90 bg-gradient-to-b from-slate-950 to-slate-900 text-slate-400 z-40">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-4 px-4 py-6 text-xs md:flex-row md:justify-between md:px-8">
        <p className="text-[1.2rem] font-semibold italic tracking-tight text-cyan-400">Matrix</p>
        <p>© {new Date().getFullYear()} Matrix. All rights reserved.</p>
        <nav className="flex items-center gap-5">
          <a href="#" className="inline-flex items-center gap-1 hover:text-slate-200">
            <Shield size={13} />
            Privacy
          </a>
          <a href="#" className="inline-flex items-center gap-1 hover:text-slate-200">
            <FileText size={13} />
            Terms
          </a>
          <a href="#" className="inline-flex items-center gap-1 hover:text-slate-200">
            <Mail size={13} />
            Contact
          </a>
        </nav>
      </div>
    </footer>
  )
}
