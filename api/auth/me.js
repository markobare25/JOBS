import {
  getRedisConfig,
  getVerifiedUserSession,
  loadUsersStore,
  sanitizeUser,
} from './_lib.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const sessionSecret = (process.env.SESSION_SECRET || '').trim();
  if (!sessionSecret) {
    return res.status(503).json({ authenticated: false, error: 'Authentication is not configured.' });
  }

  const session = getVerifiedUserSession(req, sessionSecret);
  if (!session) {
    return res.status(401).json({ authenticated: false });
  }

  const redis = getRedisConfig();
  if (!redis) {
    return res.status(200).json({
      ok: true,
      authenticated: true,
      user: {
        id: session.id || session.sub || session.email,
        email: session.email,
        role: session.role || 'job_seeker',
      },
    });
  }

  try {
    const store = await loadUsersStore(redis);
    const sessionEmail = String(session.email || '').trim().toLowerCase();
    const sessionId = String(session.id || session.sub || '').trim();
    const user = store.users.find((u) => {
      if (!u || typeof u !== 'object') return false;
      const uEmail = String(u.email || '').trim().toLowerCase();
      const uId = String(u.id || u.userId || u._id || '').trim();
      return (sessionEmail && uEmail === sessionEmail) || (sessionId && uId === sessionId);
    });

    if (!user) {
      return res.status(401).json({ authenticated: false });
    }

    return res.status(200).json({
      ok: true,
      authenticated: true,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error('auth/me error:', err);
    return res.status(502).json({ authenticated: false, error: 'Unable to load account.' });
  }
}
