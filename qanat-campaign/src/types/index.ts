export type VerificationStatus = 'Unverified' | 'Pending' | 'Verified' | 'Rejected'

export interface User {
  id: string
  x_user_id: string
  x_username: string
  x_profile_image: string | null
  x_display_name: string
  verification_status: VerificationStatus
  referral_code: string
  referred_by_code: string | null
  verified_referral_count: number
  leaderboard_rank: number | null
  total_points: number
  /** alias kept for UI components */
  total_earnings: number
  tasks_completed: TaskId[]
  is_banned: number
  is_admin: boolean
  joined_at: number
}

export interface AdminUser {
  id: string
  x_user_id: string
  x_username: string
  x_display_name: string
  x_profile_image: string | null
  verification_status: VerificationStatus
  rejection_reason: string | null
  referral_code: string
  referred_by_code: string | null
  verified_referral_count: number
  total_points: number
  tasks_completed: TaskId[]
  is_banned: number
  joined_at: number
  task_submitted_at: number | null
}

export interface AdminStats {
  total: number
  pending: number
  verified: number
  rejected: number
  banned: number
}

export type TaskId = 'follow' | 'like' | 'retweet' | 'comment' | 'quote' | 'bookmark'

export interface Task {
  id: TaskId
  label: string
  description: string
  icon: string
  reward: number
  action_url: string
}

export interface LeaderboardEntry {
  rank: number
  user_id: string
  x_username: string
  x_profile_image: string | null
  x_display_name: string
  verified_referral_count: number
  tasks_completed: number
  earnings: number
  prize: number
}

export interface CampaignSetting {
  task_instructions: string
  x_account_to_follow: string
  retweet_post_url: string
  like_post_url: string
  comment_post_url: string
  quote_post_url: string
  bookmark_post_url: string
  prize_pool_amount: string
  min_participant_threshold: number
  prize_pool_locked: boolean
  start_date: number
  end_date: number
  campaign_status: 'Active' | 'Paused' | 'Ended'
}

export interface PrizeTier {
  rank_from: number
  rank_to: number
  prize: number
  label: string
}
