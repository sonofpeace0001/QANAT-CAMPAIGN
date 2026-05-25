import { Router } from 'express'
import { db } from '../db.js'

const router = Router()

function requireAdmin (req, res, next) {
  if (!req.session.userId || !req.session.isAdmin) {
    return res.status(403).json({ error: 'Admin access required' })
  }
  next()
}

router.use(requireAdmin)

// ── List users ───────────────────────────────────────────────────────────────
router.get('/users', (req, res) => {
  const { status, search, banned } = req.query

  let query = `
    SELECT id, x_user_id, x_username, x_display_name, x_profile_image,
           verification_status, rejection_reason, referral_code, referred_by_code,
           verified_referral_count, total_points, tasks_completed,
           is_banned, joined_at, task_submitted_at
    FROM users WHERE 1=1
  `
  const params = []

  if (status && status !== 'All') {
    query += ' AND verification_status = ?'
    params.push(status)
  }
  if (banned === 'true') {
    query += ' AND is_banned = 1'
  } else if (banned === 'false') {
    query += ' AND is_banned = 0'
  }
  if (search) {
    query += ' AND (x_username LIKE ? OR x_display_name LIKE ?)'
    params.push(`%${search}%`, `%${search}%`)
  }
  query += ' ORDER BY joined_at DESC'

  const users = db.prepare(query).all(...params).map(u => ({
    ...u,
    tasks_completed: JSON.parse(u.tasks_completed || '[]'),
  }))

  const stats = db.prepare(`
    SELECT
      COUNT(*) as total,
      SUM(CASE WHEN verification_status='Pending' THEN 1 ELSE 0 END) as pending,
      SUM(CASE WHEN verification_status='Verified' THEN 1 ELSE 0 END) as verified,
      SUM(CASE WHEN verification_status='Rejected' THEN 1 ELSE 0 END) as rejected,
      SUM(CASE WHEN is_banned=1 THEN 1 ELSE 0 END) as banned
    FROM users
  `).get()

  res.json({ users, stats })
})

// ── Verify user ──────────────────────────────────────────────────────────────
router.patch('/users/:id/verify', (req, res) => {
  const result = db.prepare(`
    UPDATE users SET verification_status = 'Verified', rejection_reason = NULL
    WHERE id = ?
  `).run(req.params.id)
  if (!result.changes) return res.status(404).json({ error: 'User not found' })
  res.json({ ok: true })
})

// ── Reject user ──────────────────────────────────────────────────────────────
router.patch('/users/:id/reject', (req, res) => {
  const { reason } = req.body
  const result = db.prepare(`
    UPDATE users SET verification_status = 'Rejected', rejection_reason = ?
    WHERE id = ?
  `).run(reason || null, req.params.id)
  if (!result.changes) return res.status(404).json({ error: 'User not found' })
  res.json({ ok: true })
})

// ── Ban / revoke user ────────────────────────────────────────────────────────
router.patch('/users/:id/ban', (req, res) => {
  const result = db.prepare('UPDATE users SET is_banned = 1 WHERE id = ?').run(req.params.id)
  if (!result.changes) return res.status(404).json({ error: 'User not found' })

  // Kill their session indirectly by marking banned — checked on /auth/me
  res.json({ ok: true })
})

// ── Unban user ───────────────────────────────────────────────────────────────
router.patch('/users/:id/unban', (req, res) => {
  const result = db.prepare('UPDATE users SET is_banned = 0 WHERE id = ?').run(req.params.id)
  if (!result.changes) return res.status(404).json({ error: 'User not found' })
  res.json({ ok: true })
})

// ── Adjust points ─────────────────────────────────────────────────────────────
router.patch('/users/:id/points', (req, res) => {
  const { amount, mode } = req.body   // mode: 'add' | 'set'
  if (typeof amount !== 'number') return res.status(400).json({ error: 'amount must be a number' })

  let result
  if (mode === 'set') {
    result = db.prepare('UPDATE users SET total_points = ? WHERE id = ?').run(amount, req.params.id)
  } else {
    result = db.prepare('UPDATE users SET total_points = MAX(0, total_points + ?) WHERE id = ?').run(amount, req.params.id)
  }
  if (!result.changes) return res.status(404).json({ error: 'User not found' })

  const updated = db.prepare('SELECT total_points FROM users WHERE id = ?').get(req.params.id)
  res.json({ ok: true, total_points: updated.total_points })
})

// ── Adjust referral count ─────────────────────────────────────────────────────
router.patch('/users/:id/referrals', (req, res) => {
  const { amount, mode } = req.body   // mode: 'add' | 'set'
  if (typeof amount !== 'number') return res.status(400).json({ error: 'amount must be a number' })

  let result
  if (mode === 'set') {
    result = db.prepare('UPDATE users SET verified_referral_count = ? WHERE id = ?').run(amount, req.params.id)
  } else {
    result = db.prepare('UPDATE users SET verified_referral_count = MAX(0, verified_referral_count + ?) WHERE id = ?').run(amount, req.params.id)
  }
  if (!result.changes) return res.status(404).json({ error: 'User not found' })

  const updated = db.prepare('SELECT verified_referral_count FROM users WHERE id = ?').get(req.params.id)
  res.json({ ok: true, verified_referral_count: updated.verified_referral_count })
})

// ── Delete user ───────────────────────────────────────────────────────────────
router.delete('/users/:id', (req, res) => {
  const result = db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id)
  if (!result.changes) return res.status(404).json({ error: 'User not found' })
  res.json({ ok: true })
})

export default router
