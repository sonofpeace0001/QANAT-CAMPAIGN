import { Moon, Sun, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import type { User } from '@/types'

interface HeaderProps {
  theme: 'dark' | 'light'
  onToggleTheme: () => void
  user: User | null
  connecting: boolean
  onConnect: () => void
  onDisconnect: () => void
  activeSection: string
  onNavClick: (section: string) => void
  isAdmin?: boolean
}

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'campaign', label: 'Campaign' },
  { id: 'leaderboard', label: 'Leaderboard' },
  { id: 'dashboard', label: 'Dashboard' },
]

export function Header({
  theme,
  onToggleTheme,
  user,
  connecting,
  onConnect,
  onDisconnect,
  activeSection,
  onNavClick,
  isAdmin = false,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-qanat-green/20 bg-white/80 dark:bg-qanat-dark/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo + Name */}
          <button
            onClick={() => onNavClick('home')}
            className="flex items-center gap-3 group"
          >
            <div className="w-9 h-9 rounded-full overflow-hidden ring-2 ring-qanat-green/50 group-hover:ring-qanat-green transition-all">
              <img src="/logo.png" alt="QANAT Logo" className="w-full h-full object-cover" />
            </div>
            <span className="text-xl font-black tracking-widest text-qanat-dark dark:text-qanat-green-light">
              QANAT
            </span>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(link => (
              <button
                key={link.id}
                onClick={() => onNavClick(link.id)}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                  activeSection === link.id
                    ? 'bg-qanat-green/20 text-qanat-dark dark:text-qanat-green font-semibold'
                    : 'text-gray-600 dark:text-gray-400 hover:text-qanat-dark dark:hover:text-qanat-green-light hover:bg-qanat-green/10'
                )}
              >
                {link.label}
              </button>
            ))}
            {isAdmin && (
              <button
                onClick={() => onNavClick('admin')}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                  activeSection === 'admin'
                    ? 'bg-qanat-crimson/20 text-qanat-crimson dark:text-qanat-pink font-semibold'
                    : 'text-qanat-crimson dark:text-qanat-pink hover:bg-qanat-crimson/10'
                )}
              >
                Admin
              </button>
            )}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Theme toggle */}
            <button
              onClick={onToggleTheme}
              className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-qanat-green/10 hover:text-qanat-dark dark:hover:text-qanat-green transition-all"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Connect / Profile */}
            {user ? (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-qanat-green/10 border border-qanat-green/30">
                  <div className="w-6 h-6 rounded-full bg-qanat-green flex items-center justify-center text-xs font-bold text-qanat-dark overflow-hidden">
                    {user.x_profile_image ? (
                      <img src={user.x_profile_image} alt={user.x_username} className="w-full h-full object-cover" />
                    ) : (
                      user.x_username[0].toUpperCase()
                    )}
                  </div>
                  <span className="text-sm font-medium text-qanat-dark dark:text-qanat-green-light">
                    @{user.x_username}
                  </span>
                </div>
                <button
                  onClick={onDisconnect}
                  className="px-3 py-1.5 text-sm rounded-lg border border-qanat-crimson/50 text-qanat-crimson hover:bg-qanat-crimson hover:text-white transition-all"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                onClick={onConnect}
                disabled={connecting}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-qanat-dark dark:bg-qanat-green text-white dark:text-qanat-dark font-semibold text-sm hover:opacity-90 disabled:opacity-60 transition-all"
              >
                {connecting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                    Connect X
                  </>
                )}
              </button>
            )}

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-qanat-green/10"
              onClick={() => setMenuOpen(o => !o)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {menuOpen && (
        <div className="md:hidden border-t border-qanat-green/20 bg-white dark:bg-qanat-dark px-4 py-3 flex flex-col gap-1">
          {NAV_LINKS.map(link => (
            <button
              key={link.id}
              onClick={() => { onNavClick(link.id); setMenuOpen(false) }}
              className={cn(
                'w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-all',
                activeSection === link.id
                  ? 'bg-qanat-green/20 text-qanat-dark dark:text-qanat-green font-semibold'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-qanat-green/10'
              )}
            >
              {link.label}
            </button>
          ))}
          {isAdmin && (
            <button
              onClick={() => { onNavClick('admin'); setMenuOpen(false) }}
              className="w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium text-qanat-crimson dark:text-qanat-pink hover:bg-qanat-crimson/10 transition-all"
            >
              Admin
            </button>
          )}
        </div>
      )}
    </header>
  )
}
