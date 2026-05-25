import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { PrizeTier } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const PRIZE_TIERS: PrizeTier[] = [
  { rank_from: 1, rank_to: 1, prize: 500, label: '1st Place' },
  { rank_from: 2, rank_to: 2, prize: 300, label: '2nd Place' },
  { rank_from: 3, rank_to: 3, prize: 200, label: '3rd Place' },
  { rank_from: 4, rank_to: 10, prize: 100, label: 'Top 10' },
  { rank_from: 11, rank_to: 50, prize: 50, label: 'Top 50' },
  { rank_from: 51, rank_to: 100, prize: 20, label: 'Top 100' },
]

export function getPrizeForRank(rank: number): number {
  const tier = PRIZE_TIERS.find(t => rank >= t.rank_from && rank <= t.rank_to)
  return tier?.prize ?? 0
}

export function formatUSD(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-US').format(n)
}

export function truncateAddress(addr: string, chars = 6): string {
  if (addr.length <= chars * 2) return addr
  return `${addr.slice(0, chars)}...${addr.slice(-chars)}`
}

export function generateReferralCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

export function getRankSuffix(rank: number): string {
  if (rank === 1) return '1st'
  if (rank === 2) return '2nd'
  if (rank === 3) return '3rd'
  return `${rank}th`
}
