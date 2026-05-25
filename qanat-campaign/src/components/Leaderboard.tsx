import { Trophy, Medal, Crown } from 'lucide-react'
import { cn, formatUSD, PRIZE_TIERS } from '@/lib/utils'
import type { User, LeaderboardEntry } from '@/types'

interface LeaderboardProps {
  user: User | null
  leaderboard: LeaderboardEntry[]
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <Crown size={18} className="text-yellow-400" />
  if (rank === 2) return <Medal size={18} className="text-gray-400" />
  if (rank === 3) return <Medal size={18} className="text-amber-600" />
  return <span className="text-sm font-bold text-gray-500 dark:text-gray-400">#{rank}</span>
}

export function Leaderboard({ user, leaderboard }: LeaderboardProps) {
  const top3 = leaderboard.slice(0, 3)
  const rest = leaderboard.slice(3)

  return (
    <section id="leaderboard" className="py-20 px-4 sm:px-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center mb-12">
        <span className="inline-block px-3 py-1 rounded-full bg-yellow-400/10 border border-yellow-400/30 text-yellow-600 dark:text-yellow-400 text-xs font-semibold uppercase tracking-widest mb-4">
          Leaderboard
        </span>
        <h2 className="text-3xl sm:text-4xl font-black text-qanat-dark dark:text-qanat-green-light mb-4">
          Top Earners
        </h2>
        <p className="text-gray-600 dark:text-gray-400">Rankings update in real-time. Climb to earn more.</p>
      </div>

      {/* Prize tiers */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-12">
        {PRIZE_TIERS.map(tier => (
          <div
            key={tier.label}
            className="p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/30 text-center"
          >
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{tier.label}</p>
            <p className="text-lg font-black text-qanat-dark dark:text-qanat-green">{formatUSD(tier.prize)}</p>
          </div>
        ))}
      </div>

      {/* Podium — top 3 */}
      <div className="flex items-end justify-center gap-4 mb-10">
        {[top3[1], top3[0], top3[2]].map((entry, i) => {
          const podiumOrder = [2, 1, 3]
          const heights = ['h-28', 'h-36', 'h-24']
          const rank = podiumOrder[i]
          if (!entry) return null
          return (
            <div key={entry.user_id} className="flex flex-col items-center gap-2 flex-1 max-w-[140px]">
              {/* Avatar */}
              <div className={cn(
                'w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold overflow-hidden border-2',
                rank === 1 ? 'border-yellow-400' : rank === 2 ? 'border-gray-400' : 'border-amber-600'
              )} style={{ background: rank === 1 ? '#B9FF8A' : rank === 2 ? '#e5e7eb' : '#d97706', color: '#303030' }}>
                {entry.x_profile_image
                  ? <img src={entry.x_profile_image} alt={entry.x_username} className="w-full h-full object-cover" />
                  : entry.x_username[0].toUpperCase()
                }
              </div>
              <p className="text-xs font-semibold text-center text-qanat-dark dark:text-qanat-green-light truncate w-full text-center">
                @{entry.x_username}
              </p>
              <p className="text-xs font-bold text-qanat-crimson dark:text-qanat-pink">{formatUSD(entry.prize)}</p>
              {/* Podium block */}
              <div className={cn(
                'w-full rounded-t-xl flex items-center justify-center',
                heights[i],
                rank === 1 ? 'bg-yellow-400/20 border-t-2 border-yellow-400' :
                rank === 2 ? 'bg-gray-400/20 border-t-2 border-gray-400' :
                'bg-amber-600/20 border-t-2 border-amber-600'
              )}>
                <RankBadge rank={rank} />
              </div>
            </div>
          )
        })}
      </div>

      {/* Full table */}
      <div className="rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-x-4 px-5 py-3 bg-gray-50 dark:bg-gray-800/50 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          <span>Rank</span>
          <span>User</span>
          <span className="hidden sm:block text-right">Referrals</span>
          <span className="hidden sm:block text-right">Tasks</span>
          <span className="text-right">Prize</span>
        </div>

        <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
          {leaderboard.length === 0 && (
            <div className="py-12 text-center text-gray-400 text-sm">No verified users on the leaderboard yet</div>
          )}
          {leaderboard.map(entry => {
            const isCurrentUser = user?.x_username === entry.x_username
            return (
              <div
                key={entry.user_id}
                className={cn(
                  'grid grid-cols-[auto_1fr_auto_auto_auto] gap-x-4 items-center px-5 py-3.5 transition-colors',
                  isCurrentUser
                    ? 'bg-qanat-green/10 border-l-2 border-qanat-green'
                    : 'hover:bg-gray-50 dark:hover:bg-gray-800/30'
                )}
              >
                {/* Rank */}
                <div className="w-8 flex justify-center">
                  <RankBadge rank={entry.rank} />
                </div>

                {/* User */}
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold overflow-hidden bg-qanat-green/20 text-qanat-dark dark:text-qanat-green">
                    {entry.x_profile_image
                      ? <img src={entry.x_profile_image} alt={entry.x_username} className="w-full h-full object-cover" />
                      : entry.x_username[0].toUpperCase()
                    }
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-qanat-dark dark:text-qanat-green-light truncate">
                      {entry.x_display_name}
                      {isCurrentUser && <span className="ml-1 text-xs text-qanat-green font-normal">(you)</span>}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">@{entry.x_username}</p>
                  </div>
                </div>

                {/* Referrals */}
                <span className="hidden sm:block text-sm font-medium text-gray-700 dark:text-gray-300 text-right">
                  {entry.verified_referral_count}
                </span>

                {/* Tasks */}
                <span className="hidden sm:block text-sm font-medium text-gray-700 dark:text-gray-300 text-right">
                  {entry.tasks_completed}/6
                </span>

                {/* Prize */}
                <span className={cn(
                  'text-sm font-bold text-right',
                  entry.prize > 0 ? 'text-qanat-crimson dark:text-qanat-pink' : 'text-gray-400'
                )}>
                  {entry.prize > 0 ? formatUSD(entry.prize) : '—'}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* User not on board */}
      {user && !leaderboard.find(e => e.x_username === user.x_username) && (
        <div className="mt-4 p-4 rounded-xl bg-qanat-green/5 border border-qanat-green/20 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            You're not on the leaderboard yet — complete tasks and refer friends to climb!
          </p>
        </div>
      )}
    </section>
  )
}
