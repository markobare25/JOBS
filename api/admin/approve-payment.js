import { getVerifiedAdminSession, isOriginAllowed } from './_auth.js';

const USERS_KEY = 'terralink:users';

function getRedisConfig() {
  const url = String(
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || ''
  )
    .trim()
    .replace(/\/+$/, '');
  const token = String(
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || ''
  ).trim();
  if (!url || !token) return null;
  return { url, token };
}

async function redisCommand(cfg, command) {
  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || (data && data.error)) {
    throw new Error(data?.error || `Redis HTTP ${res.status}`);
  }
  return data ? data.result : null;
}

function sanitizeUser(user) {
  if (!user || typeof user !== 'object') return null;
  const {
    password,
    passwordHash,
    password_hash,
    salt,
    ...safe
  } = user;
  void password;
  void passwordHash;
  void password_hash;
  void salt;
  return safe;
}

function userMatches(user, targetId, targetEmail) {
  if (!user || typeof user !== 'object') return false;
  const uId = String(user.id || user.userId || user._id || '').trim();
  const uEmail = String(user.email || '').trim().toLowerCase();
  if (targetId && uId && uId === targetId) return true;
  if (targetEmail && uEmail && uEmail === targetEmail) return true;
  return false;
}

function applyPaymentUpdate(existing, nextApproved, nextStatus, adminEmail) {
  const nowIso = new Date().toISOString();
  const prevPayment =
    existing.payment && typeof existing.payment === 'object' ? existing.payment : {};
  return {
    ...existing,
    paymentApproved: nextApproved,
    paymentStatus: nextStatus,
    paymentMethod: 'whatsapp_manual',
    paymentApprovedAt: nextApproved ? nowIso : null,
    paymentApprovedBy: nextApproved ? String(adminEmail || 'admin') : null,
    updatedAt: nowIso,
    payment: {
      ...prevPayment,
      status: nextStatus,
      method: 'WhatsApp Manual Payment',
      paidAt: nextApproved ? nowIso : null,
      reference: nextApproved
        ? prevPayment.reference || 'ADMIN-APPROVED'
        : null,
      currency: prevPayment.currency || 'USD',
      amountUsd: 10,
    },
  };
}

function parseJsonSafe(raw) {
  if (raw == null) return null;
  if (typeof raw === 'object') return raw;
  if (typeof raw !== 'string') return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'POST' && req.method !== 'PATCH') {
    res.setHeader('Allow', 'POST, PATCH');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  if (!isOriginAllowed(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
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

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON request body.' });
    }
  }

  const targetId = String(body?.userId || body?.id || '').trim().slice(0, 128);
  const targetEmail = String(body?.email || '').trim().toLowerCase().slice(0, 160);

  if (!targetId && !targetEmail) {
    return res.status(400).json({ error: 'Please provide userId or email.' });
  }

  let nextApproved = false;
  if (typeof body?.approved === 'boolean') {
    nextApproved = body.approved;
  } else if (typeof body?.paymentApproved === 'boolean') {
    nextApproved = body.paymentApproved;
  } else if (typeof body?.paymentStatus === 'string') {
    const s = body.paymentStatus.trim().toLowerCase();
    nextApproved = s === 'paid' || s === 'approved';
  } else {
    return res.status(400).json({
      error: 'Please provide approved (boolean) or paymentStatus ("paid" | "unpaid" | "pending").',
    });
  }

  const requestedStatus = String(body?.paymentStatus || '').trim().toLowerCase();
  const nextStatus = nextApproved
    ? 'paid'
    : requestedStatus === 'pending' || requestedStatus === 'pending_verification'
      ? 'pending'
      : 'unpaid';

  try {
    const keyType = String((await redisCommand(redis, ['TYPE', USERS_KEY])) || 'none').toLowerCase();

    if (keyType === 'hash') {
      const flat = await redisCommand(redis, ['HGETALL', USERS_KEY]);
      const pairs = Array.isArray(flat) ? flat : [];
      let matchedField = null;
      let matchedUser = null;

      for (let i = 0; i < pairs.length; i += 2) {
        const field = String(pairs[i] ?? '');
        const parsed = parseJsonSafe(pairs[i + 1]);
        if (!parsed || typeof parsed !== 'object') continue;
        if (
          userMatches(parsed, targetId, targetEmail) ||
          (targetEmail && field.toLowerCase() === targetEmail) ||
          (targetId && field === targetId)
        ) {
          matchedField = field;
          matchedUser = parsed;
          break;
        }
      }

      if (!matchedField || !matchedUser) {
        return res.status(404).json({ error: 'User not found in Redis.' });
      }

      const updated = applyPaymentUpdate(
        matchedUser,
        nextApproved,
        nextStatus,
        auth.payload.email
      );
      await redisCommand(redis, ['HSET', USERS_KEY, matchedField, JSON.stringify(updated)]);
      return res.status(200).json({ ok: true, user: sanitizeUser(updated) });
    }

    const raw = await redisCommand(redis, ['GET', USERS_KEY]);
    const parsed = parseJsonSafe(raw);

    if (Array.isArray(parsed)) {
      const idx = parsed.findIndex((u) => userMatches(u, targetId, targetEmail));
      if (idx === -1) {
        return res.status(404).json({ error: 'User not found in Redis.' });
      }
      const updated = applyPaymentUpdate(
        parsed[idx],
        nextApproved,
        nextStatus,
        auth.payload.email
      );
      parsed[idx] = updated;
      await redisCommand(redis, ['SET', USERS_KEY, JSON.stringify(parsed)]);
      return res.status(200).json({ ok: true, user: sanitizeUser(updated) });
    }

    if (parsed && typeof parsed === 'object') {
      const keys = Object.keys(parsed);
      const matchedKey = keys.find((k) => {
        const entry = parsed[k];
        if (!entry || typeof entry !== 'object') return false;
        return (
          userMatches(entry, targetId, targetEmail) ||
          (targetEmail && k.toLowerCase() === targetEmail) ||
          (targetId && k === targetId)
        );
      });
      if (!matchedKey) {
        return res.status(404).json({ error: 'User not found in Redis.' });
      }
      const updated = applyPaymentUpdate(
        parsed[matchedKey],
        nextApproved,
        nextStatus,
        auth.payload.email
      );
      parsed[matchedKey] = updated;
      await redisCommand(redis, ['SET', USERS_KEY, JSON.stringify(parsed)]);
      return res.status(200).json({ ok: true, user: sanitizeUser(updated) });
    }

    return res.status(404).json({ error: 'No user records found in Redis.' });
  } catch (err) {
    console.error('approve-payment error:', err);
    return res.status(502).json({ error: 'Failed to update user payment status in Redis.' });
  }
}
