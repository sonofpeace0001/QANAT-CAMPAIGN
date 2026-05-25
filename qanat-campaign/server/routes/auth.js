import { Router } from 'express'
import { TwitterApi } from 'twitter-api-v2'
import { v4 as uuidv4 } from 'uuid'
import { db, generateReferralCode } from '../db.js'

const router = Router()

function getTwitterClient () {
  return new TwitterApi({
    clientId: process.env.TWITTER_CLIENT_ID,
    clientSecret: process.env.TWITTER_CLIENT_SECRET,
  })
}

const ADMIN_USERNAMES = (process.env.ADMIN_USERNAMES || '')
  .split(',')
  .map(u => u.trim().toLowerCase())
  .filter(Boolean)

// ── Start OAuth 2.0 flow ─────────────────────────────────────────────────────
router.get('/twitter', (req, res) => {
  try {
    const client = getTwitterClient()
    const { url, codeVerifier, state } = client.generateOAuth2AuthLink(
      process.env.TWITTER_CALLBACK_URL,
      { scope: ['tweet.read', 'users.read'] }
    )
    req.session.codeVerifier = codeVerifier
    req.session.oauthState = state
    req.session.save(() => res.redirect(url))
  } catch (err) {
    console.error('OAuth init error:', err)
    res.redirect('/?error=oauth_init_failed')
  }
})

// ── Handle callback ──────────────────────────────────────────────────────────
router.get('/twitter/callback', async (req, res) => {
  const { code, state, error } = req.query

  if (error) {
    return res.redirect(`/?error=${encodeURIComponent(error)}`)
  }

  const { codeVerifier, oauthState } = req.session

  if (!codeVerifier || !oauthState || state !== oauthState) {
    return res.redirect('/?error=invalid_state')
  }

  try {
    const client = getTwitterClient()
    const { client: authed, accessToken, refreshToken } = await client.loginWithOAuth2({
      code,
      codeVerifier,
      redirectUri: process.env.TWITTER_CALLBACK_URL,
    })

    const { data: xUser } = await authed.v2.me({
      'user.fields': ['profile_image_url', 'name'],
    })

    // Check for referral code in session
    const referredByCode = req.session.referredBy || null

    // Upsert user
    const existing = db.prepare('SELECT * FROM users WHERE x_user_id = ?').get(xUser.id)
    let userId

    if (existing) {
      db.prepare(`
        UPDATE users SET
          x_username = ?,
          x_display_name = ?,
          x_profile_image = ?,
          access_token = ?,
          refresh_token = ?
        WHERE x_user_id = ?
      `).run(
        xUser.username,
        xUser.name ?? xUser.username,
        xUser.profile_image_url ?? null,
        accessToken,
        refreshToken ?? null,
        xUser.id
      )
      userId = existing.id
    } else {
      userId = uuidv4()
      const referralCode = generateReferralCode()

      db.prepare(`
        INSERT INTO users
          (id, x_user_id, x_username, x_display_name, x_profile_image,
           referral_code, referred_by_code, access_token, refresh_token, joined_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        userId,
        xUser.id,
        xUser.username,
        xUser.name ?? xUser.username,
        xUser.profile_image_url ?? null,
        referralCode,
        referredByCode,
        accessToken,
        refreshToken ?? null,
        Date.now()
      )

      // Credit referrer if valid code
      if (referredByCode) {
        db.prepare(`
          UPDATE users
          SET verified_referral_count = verified_referral_count + 1
          WHERE referral_code = ?
        `).run(referredByCode)
      }
    }

    delete req.session.codeVerifier
    delete req.session.oauthState
    delete req.session.referredBy

    req.session.userId = userId
    req.session.isAdmin = ADMIN_USERNAMES.includes(xUser.username.toLowerCase())
    req.session.save(() => res.redirect('/'))
  } catch (err) {
    console.error('OAuth callback error:', err)
    res.redirect('/?error=auth_failed')
  }
})

// ── Current user ─────────────────────────────────────────────────────────────
router.get('/me', (req, res) => {
  if (!req.session.userId) {
    return res.json({ user: null })
  }
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.session.userId)
  if (!user || user.is_banned) {
    req.session.destroy(() => {})
    return res.json({ user: null })
  }
  const { access_token, refresh_token, ...safe } = user
  res.json({
    user: {
      ...safe,
      tasks_completed: JSON.parse(safe.tasks_completed || '[]'),
      is_admin: req.session.isAdmin ?? false,
    }
  })
})

// ── Logout ───────────────────────────────────────────────────────────────────
router.post('/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }))
})

export default router
