import crypto from 'node:crypto';
import {
  buildUserCookieHeader,
  getRedisConfig,
  hashPassword,
  isOriginAllowed,
  loadUsersStore,
  readJsonBody,
  sanitizeUser,
  saveNewUser,
  signUserToken,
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
  const fullName = String(body.fullName || body.name || '').trim().slice(0, 120);
  const country = String(body.country || 'Kenya').trim().slice(0, 80) || 'Kenya';
  const dialCode = String(body.dialCode || '+254').trim().slice(0, 12) || '+254';
  const phone = String(body.phone || '').trim().slice(0, 32);
  const email = String(body.email || '').trim().toLowerCase().slice(0, 160);
  const password = String(body.password || '');
  const confirmPassword =
    body.confirmPassword !== undefined ? String(body.confirmPassword) : password;

  if (fullName.length < 2) {
    return res.status(400).json({ error: 'Please enter your full name.' });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (phone.replace(/\D/g, '').length < 6) {
    return res.status(400).json({ error: 'Please enter a valid phone number.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  if (password !== confirmPassword) {
    return res.status(400).json({ error: 'Passwords do not match.' });
  }

  try {
    const store = await loadUsersStore(redis);
    const existing = store.users.find(
      (u) => u && String(u.email || '').trim().toLowerCase() === email
    );
    if (existing) {
      return res.status(409).json({
        error: 'An account with this email already exists. Please sign in instead.',
      });
    }

    const nowIso = new Date().toISOString();
    const newUser = {
      id: `usr_${crypto.randomUUID()}`,
      email,
      fullName,
      name: fullName,
      firstName: fullName.split(/\s+/)[0] || 'Member',
      country,
      dialCode,
      phone,
      role: 'job_seeker',
      passwordHash: hashPassword(password),
      paymentApproved: false,
      paymentStatus: 'unpaid',
      paymentMethod: 'whatsapp_manual',
      payment: {
        status: 'unpaid',
        method: 'WhatsApp Manual Payment',
        paidAt: null,
        reference: null,
        currency: 'USD',
        amountUsd: 10,
      },
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    await saveNewUser(redis, store, newUser);

    const token = signUserToken(newUser, sessionSecret);
    res.setHeader('Set-Cookie', buildUserCookieHeader(token));
    return res.status(201).json({ ok: true, user: sanitizeUser(newUser) });
  } catch (err) {
    console.error('register error:', err);
    return res.status(502).json({ error: 'Unable to create your account right now. Please try again.' });
  }
}
