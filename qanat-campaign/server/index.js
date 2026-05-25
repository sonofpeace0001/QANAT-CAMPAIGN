import 'dotenv/config'
import express from 'express'
import session from 'express-session'
import { createRequire } from 'module'
import { fileURLToPath } from 'url'
import path from 'path'
import { db } from './db.js'
import authRouter from './routes/auth.js'
import usersRouter from './routes/users.js'
import adminRouter from './routes/admin.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const require = createRequire(import.meta.url)

const app = express()
const PORT = process.env.PORT || 3001
const isProd = process.env.NODE_ENV === 'production'

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// ── SQLite session store ─────────────────────────────────────────────────────
// Simple session store using the sessions table in qanat.db
const sessionStore = {
  _sessions: {},
  get (sid, cb) {
    const row = db.prepare('SELECT sess FROM sessions WHERE sid = ? AND expired > ?').get(sid, Date.now())
    if (!row) return cb(null, null)
    try { cb(null, JSON.parse(row.sess)) } catch { cb(null, null) }
  },
  set (sid, sess, cb) {
    const maxAge = sess.cookie?.maxAge || 86400000
    const expired = Date.now() + maxAge
    db.prepare(`
      INSERT INTO sessions (sid, sess, expired) VALUES (?, ?, ?)
      ON CONFLICT(sid) DO UPDATE SET sess = excluded.sess, expired = excluded.expired
    `).run(sid, JSON.stringify(sess), expired)
    cb(null)
  },
  destroy (sid, cb) {
    db.prepare('DELETE FROM sessions WHERE sid = ?').run(sid)
    cb(null)
  },
}
sessionStore.touch = (sid, sess, cb) => sessionStore.set(sid, sess, cb)

app.use(session({
  store: sessionStore,
  secret: process.env.SESSION_SECRET || 'qanat-dev-secret-change-in-prod',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: isProd,
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    sameSite: isProd ? 'strict' : 'lax',
  },
}))

// ── API routes ───────────────────────────────────────────────────────────────
app.use('/api/auth', authRouter)
app.use('/api/users', usersRouter)
app.use('/api/admin', adminRouter)

// ── Serve built frontend in production ───────────────────────────────────────
if (isProd) {
  const distPath = path.join(__dirname, '../dist')
  app.use(express.static(distPath))
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'))
  })
}

// ── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 QANAT server running on http://localhost:${PORT}`)
  if (!process.env.TWITTER_CLIENT_ID) {
    console.warn('⚠️  TWITTER_CLIENT_ID not set — OAuth will not work')
    console.warn('   Copy .env.example to .env and fill in your credentials\n')
  }
})
