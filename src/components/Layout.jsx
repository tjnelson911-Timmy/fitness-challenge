import { NavLink } from 'react-router-dom'
import { Trophy, ClipboardList, Users, List, Mountain } from 'lucide-react'

const navItems = [
  { to: '/', icon: Trophy, label: 'Board' },
  { to: '/log', icon: ClipboardList, label: 'Log' },
  { to: '/history', icon: List, label: 'History' },
  { to: '/participants', icon: Users, label: 'Team' },
]

export default function Layout({ children }) {
  return (
    <div className="min-h-screen min-h-dvh flex flex-col bg-bg-dark">
      {/* Header */}
      <header className="bg-bg-card/80 backdrop-blur-md border-b border-border sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="bg-accent/15 p-2 rounded-xl">
            <Mountain className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-wide text-text-primary leading-none">
              CASCADIA
            </h1>
            <p className="text-[10px] font-semibold tracking-[0.2em] text-text-muted uppercase leading-none mt-0.5">
              Fitness Challenge
            </p>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-5 pb-24">
        {children}
      </main>

      {/* Bottom Nav */}
      <nav className="bg-bg-card/90 backdrop-blur-md border-t border-border fixed bottom-0 inset-x-0 z-50 safe-bottom">
        <div className="max-w-2xl mx-auto flex">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center gap-0.5 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] text-[11px] font-semibold transition-colors ${
                  isActive
                    ? 'text-accent'
                    : 'text-text-muted hover:text-text-secondary'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
