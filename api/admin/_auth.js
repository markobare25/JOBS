import crypto from 'node:crypto';

export const ADMIN_COOKIE_NAME = 'tsc_admin_session';
export const TOKEN_TTL_SECONDS = 8 * 60 * 60;
export const TOKEN_TTL_MS = TOKEN_TTL_SECONDS * 1000;

const SESSION_COOKIE_CANDIDATES = [
  ADMIN_COOKIE_NAME,
  'terralink_session',
  'tsc_session',
  'admin_token',
  'session',
  'auth_token',
  'token',
];

export function isOriginAllowed(req) {
  const origin = req.headers.origin;
  if (!origin) return req.headers['x-requested-with'] === 'fetch';
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const expectedHost = String(
      req.headers['x-forwarded-host'] || req.headers.host || ''
    )
      .split(',')[0]
      .trim()
      .toLowerCase();
    return Boolean(expectedHost) && originHost === expectedHost;
  } catch {
    return false;
  }
}

export function parseCookies(cookieHeader) {
  const map = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return map;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const rawVal = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      map[key] = decodeURIComponent(rawVal);
    } catch {
      map[key] = rawVal;
    }
  }
  return map;
}

export function signAdminToken(email, secret) {
  const payload = Buffer.from(
    JSON.stringify({ email, role: 'admin', exp: Date.now() + TOKEN_TTL_MS })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySignedToken(token, secret) {
  if (!token || typeof token !== 'string' || !secret) return null;
  const parts = token.split('.');
  let signedInput = '';
  let payloadB64 = '';
  let sigB64 = '';

  if (parts.length === 2) {
    [payloadB64, sigB64] = parts;
    signedInput = payloadB64;
  } else if (parts.length === 3) {
    // Support standard HS256 JWT tokens emitted by /api/auth/login
    signedInput = `${parts[0]}.${parts[1]}`;
    payloadB64 = parts[1];
    sigB64 = parts[2];
  } else {
    return null;
  }

  if (!payloadB64 || !sigB64) return null;

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(signedInput)
    .digest('base64url');

  const sigBuf = Buffer.from(sigB64);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!payload || typeof payload !== 'object') return null;
    if (typeof payload.exp !== 'number') return null;
    const expMs = payload.exp < 1e12 ? payload.exp * 1000 : payload.exp;
    if (Date.now() > expMs) return null;
    return payload;
  } catch {
    return null;
  }
}

export function getVerifiedAdminSession(req, secret) {
  if (!secret) return { ok: false, status: 503, error: 'Admin session is not configured.' };

  const cookies = parseCookies(req.headers.cookie);
  const candidates = [];

  for (const name of SESSION_COOKIE_CANDIDATES) {
    if (cookies[name]) candidates.push(cookies[name]);
  }

  const authHeader = String(req.headers.authorization || '');
  const bearerMatch = authHeader.match(/^Bearer\s+(.+)$/i);
  if (bearerMatch && bearerMatch[1].trim()) {
    candidates.push(bearerMatch[1].trim());
  }

  let sawValidNonAdmin = false;
  for (const token of candidates) {
    const payload = verifySignedToken(token, secret);
    if (!payload) continue;
    if (payload.role === 'admin') {
      return { ok: true, payload };
    }
    sawValidNonAdmin = true;
  }

  if (sawValidNonAdmin) {
    return { ok: false, status: 403, error: 'Admin privileges required.' };
  }
  return { ok: false, status: 401, error: 'Admin authentication required.' };
}

export function buildAdminCookieHeader(token) {
  return `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${TOKEN_TTL_SECONDS}`;
}

export function buildClearAdminCookieHeader() {
  return `${ADMIN_COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0`;
}
