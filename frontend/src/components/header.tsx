import { NavLink, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BadgeDollarSign,
  Bell,
  BookOpenText,
  Clapperboard,
  Sparkles,
  UserCircle2,
  Users,
  Workflow,
} from 'lucide-react'

const primaryNavItems = [
  { to: '/communities', label: 'Communities', Icon: Users },
  { to: '/studio', label: 'Studio', Icon: Clapperboard },
  { to: '/tutorial', label: 'Tutorial', Icon: BookOpenText },
  { to: '/my-account', label: 'My Account', Icon: UserCircle2 },
]


export function Header() {
  const navigate = useNavigate()

  const scrollToSection = (sectionId: string) => {
    if (window.location.pathname !== '/') {
      navigate(`/#${sectionId}`)
      return
    }

    const section = document.getElementById(sectionId)
    section?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-gradient-to-b from-slate-950 to-slate-900/95 text-slate-100 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 md:px-8">
        <NavLink to="/" className="text-[1.4rem] font-semibold italic tracking-tight text-cyan-400">
          Matrix
        </NavLink>

        <div className="hidden flex-1 items-center justify-center gap-2 lg:flex">
          <nav className="flex items-center gap-1">
            {primaryNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-1 rounded-md px-2.5 py-2 text-s transition ${isActive
                    ? 'text-blue-300'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`
                }
              >
                <item.Icon size={13} className="text-blue-400/90" />
                {item.label}
              </NavLink>
            ))}
          </nav>

          <span className="mx-1 h-4 w-px bg-slate-700" />

          <nav className="flex items-center gap-1">

            <button
              type="button"
              onClick={() => scrollToSection('create-film-section')}
              className="inline-flex items-center gap-1 rounded-md px-2.5 py-2 text-s transition text-slate-400 hover:bg-slate-800/70 hover:text-slate-200"
            >
              <Sparkles size={13} />
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works-section')}
              className="inline-flex items-center gap-1 rounded-md px-2.5 py-2 text-s transition text-slate-400 hover:bg-slate-800/70 hover:text-slate-200"
            >
              <Workflow size={13} />
              How it Works
            </button>
            <button
              type="button"
              onClick={() => navigate('/pricing')}
              className="inline-flex items-center gap-1 rounded-md px-2.5 py-2 text-s transition text-slate-400 hover:bg-slate-800/70 hover:text-slate-200"
            >
              <BadgeDollarSign size={13} />
              Pricing
            </button>
          </nav>
        </div>

        <button
          type="button"
          onClick={() => scrollToSection('create-film-section')}
          className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
        >
          <Bell size={13} />
          Get Started
          <ArrowRight size={13} />
        </button>
      </div>
    </header>
  )
}
