import { useState, useCallback, useEffect } from 'react'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { CampaignTasks } from './components/CampaignTasks'
import { Leaderboard } from './components/Leaderboard'
import { Dashboard } from './components/Dashboard'
import { AdminPage } from './components/AdminPage'
import { Footer } from './components/Footer'
import { useTheme } from './hooks/useTheme'
import { useUser } from './hooks/useUser'
import { CAMPAIGN } from './lib/mockData'
import type { LeaderboardEntry } from './types'

export default function App () {
  const { theme, toggle } = useTheme()
  const { user, loading, connecting, connectTwitter, disconnect, completeTask } = useUser()
  const [activeSection, setActiveSection] = useState('home')
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [participantCount, setParticipantCount] = useState(0)

  // Fetch leaderboard from real API
  useEffect(() => {
    fetch('/api/users/leaderboard', { credentials: 'include' })
      .then(r => r.json())
      .then(data => {
        setLeaderboard(data.leaderboard ?? [])
        setParticipantCount(data.leaderboard?.length ?? 0)
      })
      .catch(() => {})
  }, [user])

  const scrollToSection = useCallback((id: string) => {
    setActiveSection(id)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  // Show loading spinner while session is being checked
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-qanat-dark">
        <div className="flex flex-col items-center gap-3">
          <img src="/logo.png" alt="QANAT" className="w-12 h-12 rounded-full animate-pulse" />
          <span className="text-sm text-gray-500 dark:text-gray-400">Loading...</span>
        </div>
      </div>
    )
  }

  // Admin page
  if (activeSection === 'admin' && user?.is_admin) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-qanat-dark dark:text-qanat-green-light transition-colors duration-300">
        <Header
          theme={theme}
          onToggleTheme={toggle}
          user={user}
          connecting={connecting}
          onConnect={connectTwitter}
          onDisconnect={disconnect}
          activeSection={activeSection}
          onNavClick={setActiveSection}
          isAdmin={user.is_admin}
        />
        <AdminPage />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white dark:bg-qanat-dark text-qanat-dark dark:text-qanat-green-light transition-colors duration-300">
      <Header
        theme={theme}
        onToggleTheme={toggle}
        user={user}
        connecting={connecting}
        onConnect={connectTwitter}
        onDisconnect={disconnect}
        activeSection={activeSection}
        onNavClick={scrollToSection}
        isAdmin={user?.is_admin ?? false}
      />

      <main>
        <Hero
          campaign={CAMPAIGN}
          participantCount={participantCount}
          onJoin={connectTwitter}
          onScrollDown={() => scrollToSection('campaign')}
          isConnected={!!user}
          connecting={connecting}
        />

        <CampaignTasks
          user={user}
          onConnect={connectTwitter}
          onCompleteTask={completeTask}
        />

        <Leaderboard user={user} leaderboard={leaderboard} />

        <Dashboard user={user} onConnect={connectTwitter} />
      </main>

      <Footer />
    </div>
  )
}
