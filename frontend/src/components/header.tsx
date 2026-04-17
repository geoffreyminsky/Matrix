import { NavLink } from 'react-router-dom'

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/communities', label: 'Communities' },
  { to: '/studio', label: 'Studio' },
  { to: '/tutorial', label: 'Tutorial' },
  { to: '/my-account', label: 'My Account' },
]

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/95 text-slate-100 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 md:px-8">
        <NavLink to="/" className="text-lg font-semibold text-cyan-400">
          Matrix
        </NavLink>

        <nav className="flex items-center gap-1 overflow-x-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm transition ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
