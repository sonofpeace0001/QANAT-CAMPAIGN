import { useState, useEffect, useCallback } from 'react'
import {
  CheckCircle2, XCircle, Ban, ShieldCheck, Search, RefreshCw,
  Plus, Minus, Users, Clock, Award, AlertTriangle, Trash2, ChevronDown
} from 'lucide-react'
import { cn, formatUSD } from '@/lib/utils'
import type { AdminUser, AdminStats, VerificationStatus } from '@/types'

const STATUS_TABS: Array<{ label: string; value: string }> = [
  { label: 'All', value: 'All' },
  { label: 'Pending', value: 'Pending' },
  { label: 'Verified', value: 'Verified' },
  { label: 'Rejected', value: 'Rejected' },
  { label: 'Banned', value: 'Banned' },
]

interface RejectModalProps {
  user: AdminUser
  onConfirm: (reason: string) => void
  onClose: () => void
}

function RejectModal({ user, onConfirm, onClose }: RejectModalProps) {
  const [reason, setReason] = useState('')
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="bg-white dark:bg-qanat-dark border border-gray-200 dark:border-gray-700 rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <h3 className="font-bold text-lg text-qanat-dark dark:text-qanat-green-light mb-1">Reject User</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">@{user.x_username}</p>
        <textarea
          value={reason}
          onChange={e => setReason(e.target.value)}
          placeholder="Rejection reason (optional)"
          rows={3}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-qanat-dark dark:text-gray-200 resize-none focus:outline-none focus:ring-2 focus:ring-qanat-crimson/50"
        />
        <div className="flex gap-3 mt-4">
          <button onClick={onClose} className="flex-1 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            Cancel
          </button>
          <button onClick={() => onConfirm(reason)} className="flex-1 px-4 py-2 rounded-lg bg-qanat-crimson text-white text-sm font-semibold hover:opacity-90 transition-all">
            Confirm Reject
          </button>
        </div>
      </div>
    </div>
  )
}

interface AdjustModalProps {
  user: AdminUser
  type: 'points' | 'referrals'
  onConfirm: (amount: number, mode: 'add' | 'set') => void
  onClose: () => void
}

function AdjustModal({ user, type, onConfirm, onClose }: AdjustModalProps) {
  const [amount, setAmount] = useState('')
  const [mode, setMode] = useState<'add' | 'set'>('add')
  const current = type === 'points' ? user.total_points : user.verified_referral_count
  const label = type === 'points' ? 'Points' : 'Referral Count'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="bg-white dark:bg-qanat-dark border border-gray-200 dark:border-gray-700 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
        <h3 className="font-bold text-lg text-qanat-dark dark:text-qanat-green-light mb-1">Adjust {label}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">@{user.x_username}</p>
        <p className="text-xs text-gray-400 mb-4">Current: <span className="font-semibold text-qanat-dark dark:text-qanat-green">{current}</span></p>

        <div className="flex gap-2 mb-4">
          {(['add', 'set'] as const).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={cn(
                'flex-1 py-1.5 rounded-lg text-sm font-medium capitalize transition-all',
                mode === m
                  ? 'bg-qanat-dark dark:bg-qanat-green text-white dark:text-qanat-dark'
                  : 'border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              )}
            >
              {m === 'add' ? '+ Add / -  Subtract' : 'Set Value'}
            </button>
          ))}
        </div>

        <input
          type="number"
          value={amount}
          onChange={e => setAmount(e.target.value)}
          placeholder={mode === 'add' ? 'e.g. 50 or -10' : 'e.g. 200'}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-qanat-dark dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-qanat-green/50"
        />

        <div className="flex gap-3 mt-4">
          <button onClick={onClose} className="flex-1 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            Cancel
          </button>
          <button
            onClick={() => {
              const n = parseFloat(amount)
              if (!isNaN(n)) onConfirm(n, mode)
            }}
            disabled={!amount || isNaN(parseFloat(amount))}
            className="flex-1 px-4 py-2 rounded-lg bg-qanat-green text-qanat-dark text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-all"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  )
}

function StatusBadge({ status, banned }: { status: VerificationStatus; banned: number }) {
  if (banned) return (
    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/30">Banned</span>
  )
  const map: Record<string, string> = {
    Pending: 'bg-yellow-400/20 text-yellow-700 dark:text-yellow-400 border-yellow-400/30',
    Verified: 'bg-qanat-green/20 text-qanat-dark dark:text-qanat-green border-qanat-green/30',
    Rejected: 'bg-red-500/20 text-red-600 dark:text-red-400 border-red-500/30',
  }
  return (
    <span className={cn('px-2 py-0.5 rounded-full text-xs font-semibold border', map[status] ?? 'bg-gray-100 dark:bg-gray-800 text-gray-500 border-gray-200')}>
      {status}
    </span>
  )
}

export function AdminPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [activeTab, setActiveTab] = useState('All')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [rejectTarget, setRejectTarget] = useState<AdminUser | null>(null)
  const [adjustTarget, setAdjustTarget] = useState<{ user: AdminUser; type: 'points' | 'referrals' } | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (activeTab !== 'All' && activeTab !== 'Banned') params.set('status', activeTab)
      if (activeTab === 'Banned') params.set('banned', 'true')
      if (search) params.set('search', search)

      const res = await fetch(`/api/admin/users?${params}`, { credentials: 'include' })
      const data = await res.json()
      setUsers(data.users ?? [])
      setStats(data.stats ?? null)
    } finally {
      setLoading(false)
    }
  }, [activeTab, search])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  async function apiAction(url: string, method = 'PATCH', body?: object) {
    const res = await fetch(url, {
      method,
      credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
    if (res.ok) fetchUsers()
    return res
  }

  const verify = (id: string) => apiAction(`/api/admin/users/${id}/verify`)
  const ban = (id: string) => apiAction(`/api/admin/users/${id}/ban`)
  const unban = (id: string) => apiAction(`/api/admin/users/${id}/unban`)
  const del = (id: string) => {
    if (confirm('Delete this user permanently? This cannot be undone.')) {
      apiAction(`/api/admin/users/${id}`, 'DELETE')
    }
  }
  const reject = (id: string, reason: string) => {
    apiAction(`/api/admin/users/${id}/reject`, 'PATCH', { reason })
    setRejectTarget(null)
  }
  const adjustPoints = (id: string, amount: number, mode: 'add' | 'set') => {
    apiAction(`/api/admin/users/${id}/points`, 'PATCH', { amount, mode })
    setAdjustTarget(null)
  }
  const adjustReferrals = (id: string, amount: number, mode: 'add' | 'set') => {
    apiAction(`/api/admin/users/${id}/referrals`, 'PATCH', { amount, mode })
    setAdjustTarget(null)
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 pb-10 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-black text-qanat-dark dark:text-qanat-green-light">Admin Panel</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Manage campaign users and verifications</p>
          </div>
          <button
            onClick={fetchUsers}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium hover:bg-white dark:hover:bg-gray-800 transition-colors"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
            {[
              { label: 'Total', value: stats.total, icon: Users, color: 'text-gray-500' },
              { label: 'Pending', value: stats.pending, icon: Clock, color: 'text-yellow-500' },
              { label: 'Verified', value: stats.verified, icon: CheckCircle2, color: 'text-qanat-green' },
              { label: 'Rejected', value: stats.rejected, icon: XCircle, color: 'text-red-500' },
              { label: 'Banned', value: stats.banned, icon: Ban, color: 'text-red-600' },
            ].map(s => (
              <div key={s.label} className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/50">
                <s.icon size={16} className={cn('mb-1', s.color)} />
                <p className="text-xl font-black text-qanat-dark dark:text-qanat-green-light">{s.value}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-4">
          {/* Status tabs */}
          <div className="flex gap-1 p-1 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            {STATUS_TABS.map(tab => (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                  activeTab === tab.value
                    ? 'bg-qanat-dark dark:bg-qanat-green text-white dark:text-qanat-dark'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="flex-1 min-w-[200px] relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search username..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-qanat-dark dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-qanat-green/40"
            />
          </div>
        </div>

        {/* User table */}
        <div className="rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden bg-white dark:bg-gray-800/30">
          {loading ? (
            <div className="py-20 text-center text-gray-400">
              <RefreshCw size={24} className="animate-spin mx-auto mb-3" />
              Loading users...
            </div>
          ) : users.length === 0 ? (
            <div className="py-20 text-center text-gray-400">No users found</div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
              {/* Table header */}
              <div className="hidden sm:grid sm:grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 px-5 py-3 bg-gray-50 dark:bg-gray-800/50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <span>User</span>
                <span>Status</span>
                <span>Points / Tasks</span>
                <span>Referrals</span>
                <span>Actions</span>
              </div>

              {users.map(user => {
                const isExpanded = expandedId === user.id
                return (
                  <div key={user.id} className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/20">
                    {/* Main row */}
                    <div className="flex sm:grid sm:grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 items-center px-5 py-4">
                      {/* User info */}
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-bold overflow-hidden bg-qanat-green/20 text-qanat-dark dark:text-qanat-green">
                          {user.x_profile_image
                            ? <img src={user.x_profile_image} alt={user.x_username} className="w-full h-full object-cover" />
                            : user.x_username[0].toUpperCase()
                          }
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-qanat-dark dark:text-qanat-green-light truncate">{user.x_display_name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">@{user.x_username}</p>
                        </div>
                      </div>

                      {/* Status */}
                      <div className="hidden sm:flex items-center">
                        <StatusBadge status={user.verification_status} banned={user.is_banned} />
                      </div>

                      {/* Points / Tasks */}
                      <div className="hidden sm:block">
                        <p className="text-sm font-semibold text-qanat-dark dark:text-qanat-green-light">{user.total_points} pts</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{user.tasks_completed.length}/6 tasks</p>
                      </div>

                      {/* Referrals */}
                      <div className="hidden sm:block">
                        <p className="text-sm font-semibold text-qanat-dark dark:text-qanat-green-light">{user.verified_referral_count}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">verified</p>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1.5 ml-auto sm:ml-0">
                        {/* Verify */}
                        {!user.is_banned && user.verification_status !== 'Verified' && (
                          <button
                            onClick={() => verify(user.id)}
                            title="Verify"
                            className="p-1.5 rounded-lg bg-qanat-green/10 text-qanat-dark dark:text-qanat-green hover:bg-qanat-green/20 transition-colors"
                          >
                            <CheckCircle2 size={15} />
                          </button>
                        )}
                        {/* Reject */}
                        {!user.is_banned && user.verification_status !== 'Rejected' && (
                          <button
                            onClick={() => setRejectTarget(user)}
                            title="Reject"
                            className="p-1.5 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20 transition-colors"
                          >
                            <XCircle size={15} />
                          </button>
                        )}
                        {/* Ban / Unban */}
                        {user.is_banned ? (
                          <button
                            onClick={() => unban(user.id)}
                            title="Unban"
                            className="p-1.5 rounded-lg bg-qanat-green/10 text-qanat-dark dark:text-qanat-green hover:bg-qanat-green/20 transition-colors"
                          >
                            <ShieldCheck size={15} />
                          </button>
                        ) : (
                          <button
                            onClick={() => ban(user.id)}
                            title="Ban user"
                            className="p-1.5 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20 transition-colors"
                          >
                            <Ban size={15} />
                          </button>
                        )}
                        {/* Expand */}
                        <button
                          onClick={() => setExpandedId(isExpanded ? null : user.id)}
                          title="More actions"
                          className={cn(
                            'p-1.5 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all',
                            isExpanded && 'bg-gray-100 dark:bg-gray-700 rotate-180'
                          )}
                        >
                          <ChevronDown size={15} />
                        </button>
                      </div>
                    </div>

                    {/* Expanded details */}
                    {isExpanded && (
                      <div className="px-5 pb-4 border-t border-gray-100 dark:border-gray-700/50 bg-gray-50/50 dark:bg-gray-800/20">
                        <div className="pt-3 flex flex-wrap gap-4 items-start">
                          {/* Details */}
                          <div className="flex-1 min-w-[200px]">
                            <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                              <span>Joined</span><span className="text-qanat-dark dark:text-gray-300">{new Date(user.joined_at).toLocaleDateString()}</span>
                              <span>Referral code</span><span className="font-mono text-qanat-dark dark:text-gray-300">{user.referral_code}</span>
                              {user.referred_by_code && <><span>Referred by</span><span className="font-mono text-qanat-dark dark:text-gray-300">{user.referred_by_code}</span></>}
                              {user.rejection_reason && <><span>Reject reason</span><span className="text-red-500">{user.rejection_reason}</span></>}
                              <span>Tasks</span><span className="text-qanat-dark dark:text-gray-300">{user.tasks_completed.join(', ') || '—'}</span>
                            </div>
                          </div>

                          {/* Action buttons */}
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => setAdjustTarget({ user, type: 'points' })}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-xs font-medium hover:bg-white dark:hover:bg-gray-700 transition-colors"
                            >
                              <Award size={12} className="text-qanat-green" />
                              Adjust Points
                            </button>
                            <button
                              onClick={() => setAdjustTarget({ user, type: 'referrals' })}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-xs font-medium hover:bg-white dark:hover:bg-gray-700 transition-colors"
                            >
                              <Users size={12} className="text-qanat-green" />
                              Adjust Referrals
                            </button>
                            <button
                              onClick={() => del(user.id)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-xs font-medium hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                            >
                              <Trash2 size={12} />
                              Delete User
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <p className="text-xs text-gray-400 text-center mt-4">{users.length} user{users.length !== 1 ? 's' : ''} shown</p>
      </div>

      {/* Modals */}
      {rejectTarget && (
        <RejectModal
          user={rejectTarget}
          onConfirm={reason => reject(rejectTarget.id, reason)}
          onClose={() => setRejectTarget(null)}
        />
      )}
      {adjustTarget && (
        <AdjustModal
          user={adjustTarget.user}
          type={adjustTarget.type}
          onConfirm={(amount, mode) =>
            adjustTarget.type === 'points'
              ? adjustPoints(adjustTarget.user.id, amount, mode)
              : adjustReferrals(adjustTarget.user.id, amount, mode)
          }
          onClose={() => setAdjustTarget(null)}
        />
      )}
    </div>
  )
}
