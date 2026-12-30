import { getVerifiedAdminSession } from '../admin/_auth.js';
import { getRedisConfig, loadUsersStore, sanitizeUser } from './_lib.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const sessionSecret = (process.env.SESSION_SECRET || '').trim();
  const auth = getVerifiedAdminSession(req, sessionSecret);
  if (!auth.ok) {
    return res.status(auth.status).json({ error: auth.error });
  }

  const redis = getRedisConfig();
  if (!redis) {
    return res.status(503).json({
      error:
        'Redis/KV storage is not configured. Add UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN (or KV_REST_API_URL / KV_REST_API_TOKEN).',
    });
  }

  try {
    const store = await loadUsersStore(redis);
    const users = store.users
      .map(sanitizeUser)
      .filter(Boolean)
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    return res.status(200).json({ ok: true, users });
  } catch (err) {
    console.error('auth/users error:', err);
    return res.status(502).json({ error: 'Unable to load users from Redis.' });
  }
}
