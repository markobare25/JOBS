import crypto from 'node:crypto';

export const USERS_KEY = 'terralink:users';
export const USER_COOKIE_NAME = 'tsc_session';
export const USER_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60;
export const USER_TOKEN_TTL_MS = USER_TOKEN_TTL_SECONDS * 1000;

const USER_COOKIE_CANDIDATES = [
  USER_COOKIE_NAME,
  'terralink_session',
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

export function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return { ok: true, data: req.body };
  if (typeof req.body === 'string') {
    try {
      return { ok: true, data: JSON.parse(req.body) };
    } catch {
      return { ok: false, error: 'Invalid JSON request body.' };
    }
  }
  return { ok: true, data: {} };
}

export function getRedisConfig() {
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

export async function redisCommand(cfg, command) {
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

export function parseJsonSafe(raw) {
  if (raw == null) return null;
  if (typeof raw === 'object') return raw;
  if (typeof raw !== 'string') return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function loadUsersStore(cfg) {
  const keyType = String((await redisCommand(cfg, ['TYPE', USERS_KEY])) || 'none').toLowerCase();
  if (keyType === 'hash') {
    const flat = await redisCommand(cfg, ['HGETALL', USERS_KEY]);
    const pairs = Array.isArray(flat) ? flat : [];
    const entries = {};
    const users = [];
    for (let i = 0; i < pairs.length; i += 2) {
      const field = String(pairs[i] ?? '');
      const parsed = parseJsonSafe(pairs[i + 1]);
      if (!parsed || typeof parsed !== 'object') continue;
      entries[field] = parsed;
      users.push(parsed);
    }
    return { mode: 'hash', entries, users };
  }

  const raw = await redisCommand(cfg, ['GET', USERS_KEY]);
  const parsed = parseJsonSafe(raw);
  if (Array.isArray(parsed)) {
    return { mode: 'array', users: parsed };
  }
  if (parsed && typeof parsed === 'object') {
    const users = Object.values(parsed).filter((u) => u && typeof u === 'object');
    return { mode: 'object', entries: parsed, users };
  }
  return { mode: 'array', users: [] };
}

export async function saveNewUser(cfg, store, newUser) {
  if (store.mode === 'hash') {
    const field = String(newUser.email || newUser.id).toLowerCase();
    await redisCommand(cfg, ['HSET', USERS_KEY, field, JSON.stringify(newUser)]);
    return;
  }
  if (store.mode === 'object') {
    const key = String(newUser.email || newUser.id).toLowerCase();
    const next = { ...store.entries, [key]: newUser };
    await redisCommand(cfg, ['SET', USERS_KEY, JSON.stringify(next)]);
    return;
  }
  const next = Array.isArray(store.users) ? [...store.users, newUser] : [newUser];
  await redisCommand(cfg, ['SET', USERS_KEY, JSON.stringify(next)]);
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!password || !storedHash || typeof storedHash !== 'string') return false;
  if (!storedHash.startsWith('scrypt$')) return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3) return false;
  const [, salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  try {
    const expected = Buffer.from(hashHex, 'hex');
    const actual = crypto.scryptSync(String(password), salt, expected.length);
    if (actual.length !== expected.length) return false;
    return crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export function sanitizeUser(user) {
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

export function signUserToken(user, secret) {
  const payload = Buffer.from(
    JSON.stringify({
      sub: String(user.id || user.email),
      id: String(user.id || user.email),
      email: String(user.email || '').toLowerCase(),
      role: user.role === 'admin' ? 'admin' : user.role === 'hirer' ? 'hirer' : 'job_seeker',
      exp: Date.now() + USER_TOKEN_TTL_MS,
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyToken(token, secret) {
  if (!token || typeof token !== 'string' || !secret) return null;
  const parts = token.split('.');
  let signedInput = '';
  let payloadB64 = '';
  let sigB64 = '';
  if (parts.length === 2) {
    [payloadB64, sigB64] = parts;
    signedInput = payloadB64;
  } else if (parts.length === 3) {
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
    if (!payload || typeof payload !== 'object' || typeof payload.exp !== 'number') return null;
    const expMs = payload.exp < 1e12 ? payload.exp * 1000 : payload.exp;
    if (Date.now() > expMs) return null;
    return payload;
  } catch {
    return null;
  }
}

export function getVerifiedUserSession(req, secret) {
  if (!secret) return null;
  const cookies = parseCookies(req.headers.cookie);
  for (const name of USER_COOKIE_CANDIDATES) {
    const verified = verifyToken(cookies[name], secret);
    if (verified) return verified;
  }
  const authHeader = String(req.headers.authorization || '');
  const bearerMatch = authHeader.match(/^Bearer\s+(.+)$/i);
  if (bearerMatch && bearerMatch[1].trim()) {
    return verifyToken(bearerMatch[1].trim(), secret);
  }
  return null;
}

export function buildUserCookieHeader(token) {
  return `${USER_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${USER_TOKEN_TTL_SECONDS}`;
}

export function buildClearUserCookieHeader() {
  return `${USER_COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0`;
}
