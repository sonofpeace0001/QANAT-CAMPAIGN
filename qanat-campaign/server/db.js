import Database from 'better-sqlite3'
import { fileURLToPath } from 'url'
import path from 'path'
import { randomBytes } from 'crypto'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dbPath = process.env.DB_PATH || path.join(__dirname, '../qanat.db')
const db = new Database(dbPath)

db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    x_user_id TEXT UNIQUE NOT NULL,
    x_username TEXT NOT NULL,
    x_display_name TEXT DEFAULT '',
    x_profile_image TEXT,
    verification_status TEXT DEFAULT 'Pending'
      CHECK(verification_status IN ('Pending','Verified','Rejected')),
    rejection_reason TEXT,
    referral_code TEXT UNIQUE,
    referred_by_code TEXT,
    verified_referral_count INTEGER DEFAULT 0,
    leaderboard_rank INTEGER,
    total_points INTEGER DEFAULT 0,
    tasks_completed TEXT DEFAULT '[]',
    is_banned INTEGER DEFAULT 0,
    access_token TEXT,
    refresh_token TEXT,
    joined_at INTEGER NOT NULL,
    task_submitted_at INTEGER
  );

  CREATE TABLE IF NOT EXISTS sessions (
    sid TEXT PRIMARY KEY,
    sess TEXT NOT NULL,
    expired INTEGER NOT NULL
  );
`)

export function generateReferralCode () {
  return randomBytes(3).toString('hex').toUpperCase()
}

export { db }
