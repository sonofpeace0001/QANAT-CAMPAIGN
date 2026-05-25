import type { CampaignSetting, LeaderboardEntry, Task } from '@/types'
import { getPrizeForRank } from './utils'

export const CAMPAIGN: CampaignSetting = {
  task_instructions: 'Complete all tasks below to maximize your earnings. Each task earns you points that determine your leaderboard rank and prize.',
  x_account_to_follow: 'qanat_io',
  retweet_post_url: 'https://x.com/qanat_io',
  like_post_url: 'https://x.com/qanat_io',
  comment_post_url: 'https://x.com/qanat_io',
  quote_post_url: 'https://x.com/qanat_io',
  bookmark_post_url: 'https://x.com/qanat_io',
  prize_pool_amount: '$5,000',
  min_participant_threshold: 500,
  prize_pool_locked: false,
  start_date: Date.now(),
  end_date: Date.now() + 30 * 24 * 60 * 60 * 1000,
  campaign_status: 'Active',
}

export const TASKS: Task[] = [
  {
    id: 'follow',
    label: 'Follow @qanat_io',
    description: 'Follow the official QANAT account on X to stay updated.',
    icon: 'UserPlus',
    reward: 50,
    action_url: 'https://x.com/intent/follow?screen_name=qanat_io',
  },
  {
    id: 'like',
    label: 'Like the Post',
    description: 'Like our pinned announcement post on X.',
    icon: 'Heart',
    reward: 20,
    action_url: 'https://x.com/qanat_io',
  },
  {
    id: 'retweet',
    label: 'Retweet the Post',
    description: 'Retweet our announcement to spread the word.',
    icon: 'Repeat2',
    reward: 30,
    action_url: 'https://x.com/qanat_io',
  },
  {
    id: 'comment',
    label: 'Comment on the Post',
    description: 'Leave a comment on our announcement post.',
    icon: 'MessageCircle',
    reward: 40,
    action_url: 'https://x.com/qanat_io',
  },
  {
    id: 'quote',
    label: 'Quote Tweet',
    description: 'Quote tweet our post with your thoughts about QANAT.',
    icon: 'Quote',
    reward: 50,
    action_url: 'https://x.com/qanat_io',
  },
  {
    id: 'bookmark',
    label: 'Bookmark the Post',
    description: 'Bookmark our post for easy access later.',
    icon: 'Bookmark',
    reward: 10,
    action_url: 'https://x.com/qanat_io',
  },
]

const MOCK_NAMES = [
  ['cryptowhale', 'Crypto Whale', 'https://unavatar.io/twitter/cryptowhale'],
  ['web3builder', 'Web3 Builder', null],
  ['nftcollector', 'NFT Collector', 'https://unavatar.io/twitter/nftcollector'],
  ['defiking', 'DeFi King', null],
  ['blockchainbob', 'Blockchain Bob', 'https://unavatar.io/twitter/blockchainbob'],
  ['metaverse_mary', 'Metaverse Mary', null],
  ['satoshi_fan', 'Satoshi Fan', null],
  ['web3wizard', 'Web3 Wizard', null],
  ['hodlmaster', 'HODL Master', null],
  ['altcoinhunter', 'Altcoin Hunter', null],
  ['cryptoninja', 'Crypto Ninja', null],
  ['daobuilder', 'DAO Builder', null],
  ['nft_ape', 'NFT Ape', null],
  ['defi_queen', 'DeFi Queen', null],
  ['tokenomics', 'Tokenomics', null],
]

export const LEADERBOARD: LeaderboardEntry[] = MOCK_NAMES.map(([username, display, img], i) => {
  const rank = i + 1
  return {
    rank,
    user_id: `user_${i}`,
    x_username: username as string,
    x_display_name: display as string,
    x_profile_image: img as string | null,
    verified_referral_count: Math.max(0, 120 - i * 8 + Math.floor(Math.random() * 5)),
    tasks_completed: Math.min(6, 6 - Math.floor(i / 3)),
    earnings: Math.max(0, 500 - i * 30),
    prize: getPrizeForRank(rank),
  }
})
