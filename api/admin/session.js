import { getVerifiedAdminSession } from './_auth.js';

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const sessionSecret = (process.env.SESSION_SECRET || '').trim();
  const auth = getVerifiedAdminSession(req, sessionSecret);
  if (!auth.ok) {
    return res.status(auth.status).json({ authenticated: false, error: auth.error });
  }

  return res.status(200).json({ authenticated: true, email: auth.payload.email, role: 'admin' });
}
