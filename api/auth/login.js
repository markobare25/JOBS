import {
  buildUserCookieHeader,
  getRedisConfig,
  isOriginAllowed,
  loadUsersStore,
  readJsonBody,
  sanitizeUser,
  signUserToken,
  verifyPassword,
} from './_lib.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  if (!isOriginAllowed(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }

  const sessionSecret = (process.env.SESSION_SECRET || '').trim();
  if (!sessionSecret) {
    return res.status(503).json({
      error: 'Authentication is not configured yet. Set SESSION_SECRET in your environment variables.',
    });
  }

  const redis = getRedisConfig();
  if (!redis) {
    return res.status(503).json({
      error:
        'Database storage is not configured yet. Add UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN (or KV_REST_API_URL / KV_REST_API_TOKEN).',
    });
  }

  const parsedBody = readJsonBody(req);
  if (!parsedBody.ok) {
    return res.status(400).json({ error: parsedBody.error });
  }

  const body = parsedBody.data || {};
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');

  if (!email || !password) {
    return res.status(400).json({ error: 'Please enter both email and password.' });
  }

  try {
    const store = await loadUsersStore(redis);
    const user = store.users.find(
      (u) => u && String(u.email || '').trim().toLowerCase() === email
    );

    const storedHash = user?.passwordHash || user?.password_hash || '';
    if (!user || !verifyPassword(password, storedHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signUserToken(user, sessionSecret);
    res.setHeader('Set-Cookie', buildUserCookieHeader(token));
    return res.status(200).json({ ok: true, user: sanitizeUser(user) });
  } catch (err) {
    console.error('login error:', err);
    return res.status(502).json({ error: 'Unable to sign in right now. Please try again.' });
  }
}
