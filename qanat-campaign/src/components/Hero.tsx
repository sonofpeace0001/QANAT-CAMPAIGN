import { Globe, MessageCircle, ChevronDown } from 'lucide-react'
import type { CampaignSetting } from '@/types'
import { formatUSD } from '@/lib/utils'

interface HeroProps {
  campaign: CampaignSetting
  participantCount: number
  onJoin: () => void
  onScrollDown: () => void
  isConnected: boolean
  connecting: boolean
}

export function Hero({ campaign, participantCount, onJoin, onScrollDown, isConnected, connecting }: HeroProps) {
  const daysLeft = Math.ceil((campaign.end_date - Date.now()) / (1000 * 60 * 60 * 24))
  const progress = Math.min(100, (participantCount / campaign.min_participant_threshold) * 100)

  return (
    <section id="home" className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden pt-16">
      {/* Banner background */}
      <div className="absolute inset-0 z-0">
        <img
          src="/banner.jpg"
          alt="QANAT Banner"
          className="w-full h-full object-cover opacity-30 dark:opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/60 via-white/40 to-white dark:from-qanat-dark/60 dark:via-qanat-dark/40 dark:to-qanat-dark" />
      </div>

      {/* Animated orbs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-qanat-green/20 rounded-full blur-3xl animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-qanat-pink/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center">
        {/* Live badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-qanat-green/10 border border-qanat-green/40 text-sm font-medium text-qanat-dark dark:text-qanat-green mb-6">
          <span className="w-2 h-2 rounded-full bg-qanat-green animate-pulse" />
          Campaign Live · {daysLeft} days left
        </div>

        {/* Logo */}
        <div className="flex justify-center mb-6">
          <div className="w-24 h-24 rounded-full overflow-hidden ring-4 ring-qanat-green/50 shadow-2xl">
            <img src="/logo.png" alt="QANAT" className="w-full h-full object-cover" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-5xl sm:text-7xl font-black tracking-widest text-qanat-dark dark:text-qanat-green-light mb-3">
          QANAT
        </h1>
        <p className="text-lg sm:text-xl font-medium text-gray-600 dark:text-gray-300 mb-2">
          Own Your Identity. Own Your Data.
        </p>

        {/* Website + Discord links */}
        <div className="flex items-center justify-center gap-4 mb-10">
          <a
            href="https://www.qanat.io/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-qanat-dark dark:hover:text-qanat-green transition-colors"
          >
            <Globe size={14} />
            qanat.io
          </a>
          <span className="text-gray-300 dark:text-gray-600">·</span>
          <a
            href="https://discord.gg/JWgpxHmgVJ"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-indigo-500 transition-colors"
          >
            {/* Discord icon */}
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057c.003.022.015.043.031.056A19.9 19.9 0 0 0 6.1 21.1a.077.077 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z" />
            </svg>
            Join Discord
          </a>
        </div>

        {/* Prize pool */}
        <div className="inline-flex flex-col items-center gap-1 px-8 py-4 rounded-2xl bg-qanat-dark/5 dark:bg-qanat-green/5 border border-qanat-dark/10 dark:border-qanat-green/20 mb-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-gray-500 dark:text-gray-400">Total Prize Pool</span>
          <span className="text-4xl font-black text-qanat-dark dark:text-qanat-green">{campaign.prize_pool_amount}</span>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            Unlocks at {campaign.min_participant_threshold.toLocaleString()} verified participants
          </span>
        </div>

        {/* Progress bar */}
        <div className="max-w-md mx-auto mb-8">
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-2">
            <span>{participantCount.toLocaleString()} participants</span>
            <span>{campaign.min_participant_threshold.toLocaleString()} goal</span>
          </div>
          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-qanat-green to-qanat-pink rounded-full transition-all duration-1000"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-center mt-2 text-gray-500 dark:text-gray-400">{Math.round(progress)}% of goal reached</p>
        </div>

        {/* CTA */}
        {!isConnected ? (
          <button
            onClick={onJoin}
            disabled={connecting}
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-qanat-dark dark:bg-qanat-green text-white dark:text-qanat-dark font-bold text-lg hover:opacity-90 disabled:opacity-60 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
          >
            {connecting ? (
              <>
                <span className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                Connecting...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
                Join Campaign with X
              </>
            )}
          </button>
        ) : (
          <button
            onClick={onScrollDown}
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-qanat-green text-qanat-dark font-bold text-lg hover:opacity-90 transition-all shadow-lg"
          >
            View Tasks & Earn
          </button>
        )}

        {/* Scroll indicator */}
        <div className="mt-16 flex justify-center">
          <button onClick={onScrollDown} className="text-gray-400 hover:text-qanat-green transition-colors animate-bounce">
            <ChevronDown size={28} />
          </button>
        </div>
      </div>
    </section>
  )
}
