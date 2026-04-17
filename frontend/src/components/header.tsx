import { NavLink } from 'react-router-dom'

const primaryNavItems = [
  { to: '/communities', label: 'Communities' },
  { to: '/studio', label: 'Studio' },
  { to: '/tutorial', label: 'Tutorial' },
  { to: '/my-account', label: 'My Account' },
]

const secondaryNavItems = [
  { to: '/features', label: 'Features' },
  { to: '/how-it-works', label: 'How it Works' },
  { to: '/pricing', label: 'Pricing' },
]

function DotIcon() {
  return <span className="h-1.5 w-1.5 rounded-full bg-cyan-400/80" aria-hidden />
}

export function Header() {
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
                  `flex items-center gap-1 rounded-md px-2.5 py-2 text-xs transition ${
                    isActive
                      ? 'text-blue-300'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`
                }
              >
                <DotIcon />
                {item.label}
              </NavLink>
            ))}
          </nav>

          <span className="mx-1 h-4 w-px bg-slate-700" />

          <nav className="flex items-center gap-1">
            {secondaryNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-md px-2.5 py-2 text-xs transition ${
                    isActive
                      ? 'text-blue-300'
                      : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <button
          type="button"
          className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
        >
          Get Started
        </button>
      </div>
    </header>
  )
}
