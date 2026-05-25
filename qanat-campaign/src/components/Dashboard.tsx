import { Copy, CheckCircle2, Clock, Trophy, Users, Star, TrendingUp } from 'lucide-react'
import { useState } from 'react'
import { cn, formatUSD, getPrizeForRank, PRIZE_TIERS, getRankSuffix } from '@/lib/utils'
import { TASKS } from '@/lib/mockData'
import type { User } from '@/types'

interface DashboardProps {
  user: User | null
  onConnect: () => void
}

export function Dashboard({ user, onConnect }: DashboardProps) {
  const [copied, setCopied] = useState(false)

  const copyReferral = () => {
    if (!user) return
    navigator.clipboard.writeText(`https://qanat.io/ref/${user.referral_code}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!user) {
    return (
      <section id="dashboard" className="py-20 px-4 sm:px-6 max-w-4xl mx-auto text-center">
        <div className="p-12 rounded-2xl border-2 border-dashed border-qanat-green/30">
          <div className="w-16 h-16 rounded-full bg-qanat-green/10 flex items-center justify-center mx-auto mb-4">
            <Trophy size={28} className="text-qanat-green" />
          </div>
          <h2 className="text-2xl font-black text-qanat-dark dark:text-qanat-green-light mb-2">Your Dashboard</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Connect your X account to view your stats, referrals, and earnings.</p>
          <button
            onClick={onConnect}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-qanat-dark dark:bg-qanat-green text-white dark:text-qanat-dark font-bold hover:opacity-90 transition-all"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
            Connect with X
          </button>
        </div>
      </section>
    )
  }

  const rank = user.leaderboard_rank
  const prize = rank ? getPrizeForRank(rank) : 0
  const completedCount = user.tasks_completed.length
  const taskProgress = (completedCount / TASKS.length) * 100

  const statusColors: Record<string, string> = {
    Verified: 'bg-qanat-green/20 text-qanat-dark dark:text-qanat-green border-qanat-green/40',
    Pending: 'bg-yellow-400/20 text-yellow-700 dark:text-yellow-400 border-yellow-400/40',
    Rejected: 'bg-red-500/20 text-red-700 dark:text-red-400 border-red-500/40',
    Unverified: 'bg-gray-100 dark:bg-gray-800 text-gray-500 border-gray-200 dark:border-gray-700',
  }

  return (
    <section id="dashboard" className="py-20 px-4 sm:px-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center mb-12">
        <span className="inline-block px-3 py-1 rounded-full bg-qanat-green/10 border border-qanat-green/30 text-qanat-dark dark:text-qanat-green text-xs font-semibold uppercase tracking-widest mb-4">
          Dashboard
        </span>
        <h2 className="text-3xl sm:text-4xl font-black text-qanat-dark dark:text-qanat-green-light mb-2">
          Your Stats
        </h2>
      </div>

      {/* Profile card */}
      <div className="mb-6 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/30">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full flex items-center justify-center text-xl font-black overflow-hidden bg-qanat-green text-qanat-dark flex-shrink-0">
            {user.x_profile_image
              ? <img src={user.x_profile_image} alt={user.x_username} className="w-full h-full object-cover" />
              : user.x_username[0].toUpperCase()
            }
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-bold text-qanat-dark dark:text-qanat-green-light">{user.x_display_name}</h3>
              <span className={cn('px-2 py-0.5 rounded-full text-xs font-semibold border', statusColors[user.verification_status])}>
                {user.verification_status}
              </span>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">@{user.x_username}</p>
          </div>
          {rank && (
            <div className="text-right flex-shrink-0">
              <p className="text-xs text-gray-500 dark:text-gray-400">Rank</p>
              <p className="text-2xl font-black text-qanat-dark dark:text-qanat-green">#{rank}</p>
            </div>
          )}
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Points Earned', value: user.total_points ?? user.total_earnings ?? 0, icon: Star, color: 'text-qanat-green' },
          { label: 'Referrals', value: user.verified_referral_count, icon: Users, color: 'text-qanat-pink' },
          { label: 'Tasks Done', value: `${completedCount}/${TASKS.length}`, icon: CheckCircle2, color: 'text-blue-400' },
          { label: 'Est. Prize', value: prize > 0 ? formatUSD(prize) : 'N/A', icon: Trophy, color: 'text-yellow-400' },
        ].map(stat => (
          <div key={stat.label} className="p-4 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/30">
            <stat.icon size={18} className={cn('mb-2', stat.color)} />
            <p className="text-xl font-black text-qanat-dark dark:text-qanat-green-light">{stat.value}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Task progress */}
      <div className="mb-6 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/30">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-qanat-dark dark:text-qanat-green-light">Task Progress</h3>
          <span className="text-sm font-semibold text-qanat-green">{Math.round(taskProgress)}%</span>
        </div>
        <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mb-4">
          <div
            className="h-full bg-gradient-to-r from-qanat-green to-qanat-pink rounded-full transition-all duration-500"
            style={{ width: `${taskProgress}%` }}
          />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {TASKS.map(task => {
            const done = user.tasks_completed.includes(task.id)
            return (
              <div key={task.id} className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium',
                done ? 'bg-qanat-green/10 text-qanat-dark dark:text-qanat-green' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
              )}>
                {done ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                {task.label}
              </div>
            )
          })}
        </div>
      </div>

      {/* Referral section */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-qanat-dark to-gray-900 border border-qanat-green/30">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h3 className="text-white font-bold text-lg">Your Referral Link</h3>
            <p className="text-gray-400 text-sm mt-1">Share to earn bonus points and climb the leaderboard faster</p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-xs text-gray-500">Verified Referrals</p>
            <p className="text-2xl font-black text-qanat-green">{user.verified_referral_count}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex-1 px-4 py-2.5 rounded-lg bg-white/10 border border-white/20 font-mono text-white text-sm overflow-hidden text-ellipsis whitespace-nowrap">
            qanat.io/ref/{user.referral_code}
          </div>
          <button
            onClick={copyReferral}
            className={cn(
              'flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-lg font-semibold text-sm transition-all',
              copied
                ? 'bg-qanat-green/20 text-qanat-green border border-qanat-green/40'
                : 'bg-qanat-green text-qanat-dark hover:opacity-90'
            )}
          >
            {copied ? <CheckCircle2 size={14} /> : <Copy size={14} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>

        {/* Prize tiers hint */}
        <div className="mt-4 pt-4 border-t border-white/10">
          <p className="text-xs text-gray-500 mb-2">Prize tiers — earn per verified referral:</p>
          <div className="flex flex-wrap gap-2">
            {PRIZE_TIERS.map(tier => (
              <span key={tier.label} className="px-2 py-1 rounded-md bg-white/5 border border-white/10 text-xs text-gray-400">
                {tier.label}: <span className="text-qanat-green font-semibold">{formatUSD(tier.prize)}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
