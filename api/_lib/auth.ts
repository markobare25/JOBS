import crypto from 'node:crypto';

export const USERS_HASH_KEY = 'terralink:users';
export const SESSION_COOKIE = 'terralink_session';
export const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days
export const SESSION_TTL_MS = SESSION_TTL_SECONDS * 1000;

export type SessionRole = 'job_seeker' | 'employer' | 'hirer' | 'admin';

export interface SessionPayload {
  uid: string;
  email: string;
  role: SessionRole;
  iat: number;
  exp: number;
}

export interface RedisConfig {
  url: string;
  token: string;
}

const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

export function getRedisConfig(): RedisConfig | null {
  const url = (
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL ||
    ''
  )
    .trim()
    .replace(/\/+$/, '');
  const token = (
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    ''
  ).trim();
  if (!url || !token) return null;
  return { url, token };
}

export async function redisCommand<T = unknown>(args: (string | number)[]): Promise<T> {
  const cfg = getRedisConfig();
  if (!cfg) {
    throw new Error('Redis store not configured');
  }
  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`Persistent store error (HTTP ${res.status})`);
  }
  const json = (await res.json()) as { result: T; error?: string };
  if (json.error) {
    throw new Error(`Persistent store error: ${json.error}`);
  }
  return json.result;
}

/**
 * Normalizes Upstash/KV HGETALL output (supports both flat arrays and plain objects).
 */
export function parseHashEntries(raw: unknown): Array<[string, string]> {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    const out: Array<[string, string]> = [];
    for (let i = 0; i + 1 < raw.length; i += 2) {
      const field = raw[i];
      const value = raw[i + 1];
      if (typeof field === 'string' && typeof value === 'string') {
        out.push([field, value]);
      }
    }
    return out;
  }
  if (typeof raw === 'object') {
    const out: Array<[string, string]> = [];
    for (const [field, value] of Object.entries(raw as Record<string, unknown>)) {
      if (typeof value === 'string') {
        out.push([field, value]);
      }
    }
    return out;
  }
  return [];
}

function getSessionSecret(): string {
  const explicit = process.env.SESSION_SECRET?.trim();
  if (explicit) return explicit;
  const redisToken = getRedisConfig()?.token;
  if (redisToken) {
    return crypto.createHash('sha256').update(`terralink:session:${redisToken}`).digest('hex');
  }
  return EPHEMERAL_SESSION_SECRET;
}

function signHmac(encodedPayload: string): string {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');
}

export function signSessionToken(input: {
  uid: string;
  email: string;
  role: SessionRole;
  ttlSeconds?: number;
}): string {
  const now = Date.now();
  const ttlMs = (input.ttlSeconds ?? SESSION_TTL_SECONDS) * 1000;
  const payload: SessionPayload = {
    uid: input.uid,
    email: normalizeEmail(input.email),
    role: input.role,
    iat: now,
    exp: now + ttlMs,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = signHmac(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(token: string | null | undefined): SessionPayload | null {
  if (typeof token !== 'string' || !token) return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0 || dotIdx === token.length - 1 || token.indexOf('.', dotIdx + 1) !== -1) {
    return null;
  }
  const encodedPayload = token.slice(0, dotIdx);
  const receivedSig = token.slice(dotIdx + 1);
  const expectedSig = signHmac(encodedPayload);

  const a = Buffer.from(receivedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as Partial<SessionPayload>;
    if (
      !parsed ||
      typeof parsed.uid !== 'string' ||
      !parsed.uid ||
      typeof parsed.email !== 'string' ||
      !parsed.email ||
      typeof parsed.role !== 'string' ||
      !['job_seeker', 'employer', 'hirer', 'admin'].includes(parsed.role) ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= Date.now()
    ) {
      return null;
    }
    return {
      uid: parsed.uid,
      email: normalizeEmail(parsed.email),
      role: parsed.role as SessionRole,
      iat: typeof parsed.iat === 'number' ? parsed.iat : 0,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (typeof password !== 'string' || typeof storedHash !== 'string') return false;
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hex] = parts;
  if (!salt || !hex || !/^[0-9a-f]+$/i.test(hex)) return false;
  const expected = Buffer.from(hex, 'hex');
  if (expected.length !== 64) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function timingSafeTextEqual(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

export function getPrimaryAdminCredentials(): { email: string; password: string } | null {
  const email = normalizeEmail(process.env.ADMIN_EMAIL);
  const password = typeof process.env.ADMIN_PASSWORD === 'string' ? process.env.ADMIN_PASSWORD : '';
  if (!email || !isValidEmail(email) || !password) return null;
  return { email, password };
}

export function verifyPrimaryAdminCredentials(emailInput: string, passwordInput: string): boolean {
  const creds = getPrimaryAdminCredentials();
  if (!creds) return false;
  const normalizedInput = normalizeEmail(emailInput);
  const emailMatches = timingSafeTextEqual(normalizedInput, creds.email);
  const passwordMatches = timingSafeTextEqual(passwordInput, creds.password);
  return emailMatches && passwordMatches;
}

export function buildEnvAdminSessionPayload(adminEmail: string) {
  const normalized = normalizeEmail(adminEmail);
  const now = new Date().toISOString();
  return {
    user: {
      uid: 'env-admin',
      fullName: 'Terralink Administrator',
      email: normalized,
      country: 'Kenya',
      callingCode: '+254',
      phone: '',
      phoneCode: '+254',
      phoneNumber: '',
      role: 'admin' as const,
      accountStatus: 'active' as const,
      profileCompleted: true,
      paymentStatus: 'exempt' as const,
      emailVerified: true,
      suspendedReason: '',
      lastLoginAt: now,
      createdAt: now,
      updatedAt: now,
    },
    seekerProfile: null,
    employerProfile: null,
    isAdmin: true,
    adminRole: {
      uid: 'env-admin',
      email: normalized,
      fullName: 'Terralink Administrator',
      role: 'super_admin' as const,
      active: true,
      grantedByUid: 'system',
      grantedByEmail: 'env',
      grantedAt: now,
    },
  };
}

export function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${crypto.randomBytes(6).toString('hex')}`;
}

export function clamp(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().slice(0, maxLen);
}

export function normalizeEmail(raw: unknown): string {
  return clamp(raw, 160).toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^0-9]/g, '');
  return digits.length >= 7 && digits.length <= 15 && phone.length <= 30;
}

export function validatePassword(password: string): string | null {
  if (typeof password !== 'string' || password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must include both letters and numbers.';
  }
  return null;
}
