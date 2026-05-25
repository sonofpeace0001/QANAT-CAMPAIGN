import {
  UserPlus, Heart, Repeat2, MessageCircle, Quote, Bookmark,
  CheckCircle2, ExternalLink, Lock
} from 'lucide-react'
import { cn, formatUSD } from '@/lib/utils'
import { TASKS, CAMPAIGN } from '@/lib/mockData'
import type { User, TaskId } from '@/types'

const ICON_MAP: Record<string, React.ElementType> = {
  UserPlus, Heart, Repeat2, MessageCircle, Quote, Bookmark,
}

interface CampaignTasksProps {
  user: User | null
  onConnect: () => void
  onCompleteTask: (taskId: TaskId) => void
}

export function CampaignTasks({ user, onConnect, onCompleteTask }: CampaignTasksProps) {
  const totalReward = TASKS.reduce((sum, t) => sum + t.reward, 0)

  return (
    <section id="campaign" className="py-20 px-4 sm:px-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center mb-12">
        <span className="inline-block px-3 py-1 rounded-full bg-qanat-pink/10 border border-qanat-pink/30 text-qanat-crimson dark:text-qanat-pink text-xs font-semibold uppercase tracking-widest mb-4">
          Active Campaign
        </span>
        <h2 className="text-3xl sm:text-4xl font-black text-qanat-dark dark:text-qanat-green-light mb-4">
          Complete Tasks & Earn
        </h2>
        <p className="text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
          {CAMPAIGN.task_instructions}
        </p>
        <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-qanat-green/10 border border-qanat-green/30 text-sm">
          <span className="text-gray-600 dark:text-gray-400">Total task rewards:</span>
          <span className="font-bold text-qanat-dark dark:text-qanat-green">{totalReward} pts</span>
        </div>
      </div>

      {/* User progress */}
      {user && (
        <div className="mb-8 p-4 rounded-2xl bg-qanat-green/5 border border-qanat-green/20">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Your progress</p>
              <p className="text-xl font-bold text-qanat-dark dark:text-qanat-green-light">
                {user.tasks_completed.length} / {TASKS.length} tasks completed
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500 dark:text-gray-400">Points earned</p>
              <p className="text-xl font-bold text-qanat-dark dark:text-qanat-green">{user.total_earnings} pts</p>
            </div>
          </div>
          <div className="mt-3 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-qanat-green to-qanat-pink rounded-full transition-all duration-500"
              style={{ width: `${(user.tasks_completed.length / TASKS.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Task cards */}
      <div className="grid gap-4">
        {TASKS.map((task, i) => {
          const Icon = ICON_MAP[task.icon] ?? CheckCircle2
          const isCompleted = user?.tasks_completed.includes(task.id) ?? false
          const isLocked = !user

          return (
            <div
              key={task.id}
              className={cn(
                'group flex items-center gap-4 p-5 rounded-2xl border transition-all',
                isCompleted
                  ? 'border-qanat-green/40 bg-qanat-green/5'
                  : isLocked
                  ? 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/30 opacity-70'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/30 hover:border-qanat-green/50 hover:shadow-md hover:shadow-qanat-green/10'
              )}
            >
              {/* Step number / check */}
              <div className={cn(
                'flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold',
                isCompleted
                  ? 'bg-qanat-green text-qanat-dark'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
              )}>
                {isCompleted ? <CheckCircle2 size={20} /> : i + 1}
              </div>

              {/* Icon */}
              <div className={cn(
                'flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center',
                isCompleted
                  ? 'bg-qanat-green/20 text-qanat-dark dark:text-qanat-green'
                  : 'bg-qanat-dark/5 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
              )}>
                <Icon size={20} />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className={cn(
                    'font-semibold text-sm',
                    isCompleted ? 'text-qanat-dark dark:text-qanat-green line-through opacity-60' : 'text-qanat-dark dark:text-qanat-green-light'
                  )}>
                    {task.label}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-qanat-pink/10 text-qanat-crimson dark:text-qanat-pink text-xs font-bold">
                    +{task.reward} pts
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{task.description}</p>
              </div>

              {/* Action button */}
              {isLocked ? (
                <div className="flex-shrink-0">
                  <Lock size={16} className="text-gray-400" />
                </div>
              ) : isCompleted ? (
                <div className="flex-shrink-0 px-3 py-1.5 rounded-lg bg-qanat-green/20 text-qanat-dark dark:text-qanat-green text-xs font-semibold">
                  Done
                </div>
              ) : (
                <a
                  href={task.action_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onCompleteTask(task.id)}
                  className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-qanat-dark dark:bg-qanat-green text-white dark:text-qanat-dark text-xs font-semibold hover:opacity-90 transition-all"
                >
                  Go
                  <ExternalLink size={12} />
                </a>
              )}
            </div>
          )
        })}
      </div>

      {/* Not connected CTA */}
      {!user && (
        <div className="mt-8 text-center p-6 rounded-2xl border-2 border-dashed border-qanat-green/30">
          <p className="text-gray-600 dark:text-gray-400 mb-4">Connect your X account to start earning</p>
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
      )}

      {/* Referral section */}
      {user && (
        <div className="mt-8 p-6 rounded-2xl bg-gradient-to-br from-qanat-dark to-gray-900 dark:from-qanat-green/10 dark:to-qanat-dark border border-qanat-green/30">
          <h3 className="text-white dark:text-qanat-green-light font-bold text-lg mb-1">Refer Friends & Earn More</h3>
          <p className="text-gray-400 text-sm mb-4">Each verified referral boosts your leaderboard rank and earnings.</p>
          <div className="flex items-center gap-3">
            <div className="flex-1 px-4 py-2.5 rounded-lg bg-white/10 border border-white/20 font-mono text-white text-sm tracking-widest">
              {user.referral_code}
            </div>
            <button
              onClick={() => navigator.clipboard.writeText(`https://qanat.io/ref/${user.referral_code}`)}
              className="px-4 py-2.5 rounded-lg bg-qanat-green text-qanat-dark font-semibold text-sm hover:opacity-90 transition-all"
            >
              Copy Link
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            {user.verified_referral_count} verified referral{user.verified_referral_count !== 1 ? 's' : ''} so far
          </p>
        </div>
      )}
    </section>
  )
}
