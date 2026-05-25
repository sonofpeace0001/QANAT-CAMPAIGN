import { Router } from 'express'
import { db } from '../db.js'

const router = Router()

const TASK_POINTS = {
  follow: 50,
  like: 20,
  retweet: 30,
  comment: 40,
  quote: 50,
  bookmark: 10,
}

function requireAuth (req, res, next) {
  if (!req.session.userId) return res.status(401).json({ error: 'Not authenticated' })
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.session.userId)
  if (!user || user.is_banned) return res.status(403).json({ error: 'Account banned or not found' })
  req.dbUser = user
  next()
}

// ── Complete a task ──────────────────────────────────────────────────────────
router.post('/tasks/:taskId', requireAuth, (req, res) => {
  const { taskId } = req.params
  const user = req.dbUser

  if (!TASK_POINTS[taskId]) {
    return res.status(400).json({ error: 'Unknown task' })
  }

  const completed = JSON.parse(user.tasks_completed || '[]')
  if (completed.includes(taskId)) {
    return res.json({ already_completed: true, tasks_completed: completed, total_points: user.total_points })
  }

  completed.push(taskId)
  const points = TASK_POINTS[taskId]

  db.prepare(`
    UPDATE users SET
      tasks_completed = ?,
      total_points = total_points + ?,
      task_submitted_at = ?
    WHERE id = ?
  `).run(JSON.stringify(completed), points, Date.now(), user.id)

  const updated = db.prepare('SELECT total_points FROM users WHERE id = ?').get(user.id)

  res.json({
    ok: true,
    tasks_completed: completed,
    total_points: updated.total_points,
    points_earned: points,
  })
})

// ── Leaderboard ──────────────────────────────────────────────────────────────
router.get('/leaderboard', (req, res) => {
  const rows = db.prepare(`
    SELECT
      id, x_username, x_display_name, x_profile_image,
      verified_referral_count, tasks_completed, total_points
    FROM users
    WHERE is_banned = 0 AND verification_status = 'Verified'
    ORDER BY total_points DESC, verified_referral_count DESC
    LIMIT 100
  `).all()

  const leaderboard = rows.map((r, i) => ({
    rank: i + 1,
    user_id: r.id,
    x_username: r.x_username,
    x_display_name: r.x_display_name,
    x_profile_image: r.x_profile_image,
    verified_referral_count: r.verified_referral_count,
    tasks_completed: JSON.parse(r.tasks_completed || '[]').length,
    total_points: r.total_points,
    prize: getPrize(i + 1),
  }))

  res.json({ leaderboard })
})

function getPrize (rank) {
  if (rank === 1) return 500
  if (rank === 2) return 300
  if (rank === 3) return 200
  if (rank <= 10) return 100
  if (rank <= 50) return 50
  if (rank <= 100) return 20
  return 0
}

export default router
