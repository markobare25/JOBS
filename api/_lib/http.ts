import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  verifySessionToken,
  type SessionPayload,
} from './auth.js';

export interface VercelLikeRequest extends IncomingMessage {
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
  cookies?: Record<string, string>;
}

export interface VercelLikeResponse extends ServerResponse {
  status?: (code: number) => VercelLikeResponse;
  json?: (body: unknown) => void;
}

export { SESSION_COOKIE, SESSION_TTL_MS, SESSION_TTL_SECONDS } from './auth.js';

export function sendJson(res: VercelLikeResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export async function readJsonBody(req: VercelLikeRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string' && req.body.trim().length > 0) {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  if (Buffer.isBuffer(req.body) && req.body.length > 0) {
    try {
      const parsed = JSON.parse(req.body.toString('utf8'));
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }

  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    const MAX_BODY_BYTES = 1024 * 256; // 256 KB

    req.on('data', (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.length;
      if (totalBytes <= MAX_BODY_BYTES) {
        chunks.push(buf);
      }
    });
    req.on('end', () => {
      if (totalBytes === 0 || totalBytes > MAX_BODY_BYTES) {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        resolve(parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}

export function getSessionTokenFromRequest(req: VercelLikeRequest): string | null {
  const cookies = req.cookies ?? parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE];
  if (typeof token === 'string' && token.trim().length > 0) {
    return token.trim();
  }
  return null;
}

export function getSessionFromRequest(req: VercelLikeRequest): SessionPayload | null {
  const rawToken = getSessionTokenFromRequest(req);
  if (!rawToken) return null;
  return verifySessionToken(rawToken);
}

export function isHttpsRequest(req: VercelLikeRequest): boolean {
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string' && proto.split(',')[0].trim() === 'https') {
    return true;
  }
  const encrypted = (req.socket as { encrypted?: boolean } | undefined)?.encrypted;
  return Boolean(encrypted || process.env.VERCEL === '1' || process.env.NODE_ENV === 'production');
}

export function setSessionCookie(req: VercelLikeRequest, res: VercelLikeResponse, rawToken: string): void {
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(rawToken)}`,
    'HttpOnly',
    'Path=/',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (isHttpsRequest(req)) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(req: VercelLikeRequest, res: VercelLikeResponse): void {
  const parts = [`${SESSION_COOKIE}=`, 'HttpOnly', 'Path=/', 'Max-Age=0'];
  if (isHttpsRequest(req)) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function isSafeCsrfRequest(req: VercelLikeRequest): boolean {
  const method = (req.method || 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return true;
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') return true;
  const origin = req.headers.origin;
  if (!origin) return true;
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '')
    .split(',')[0]
    .trim();
  try {
    const parsed = new URL(origin);
    return parsed.host === host;
  } catch {
    return false;
  }
}

export {
  buildEnvAdminSessionPayload,
  clamp,
  getPrimaryAdminCredentials,
  getRedisConfig,
  hashPassword,
  isValidEmail,
  isValidPhone,
  makeId,
  normalizeEmail,
  parseHashEntries,
  redisCommand,
  sha256,
  signSessionToken,
  USERS_HASH_KEY,
  validatePassword,
  verifyPassword,
  verifyPrimaryAdminCredentials,
  verifySessionToken,
} from './auth.js';

export function handleOptions(req: VercelLikeRequest, res: VercelLikeResponse): boolean {
  if ((req.method || '').toUpperCase() === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Cache-Control', 'no-store');
    res.end();
    return true;
  }
  return false;
}

export function requireMethod(
  req: VercelLikeRequest,
  res: VercelLikeResponse,
  expected: 'GET' | 'POST'
): boolean {
  const method = (req.method || '').toUpperCase();
  if (method !== expected) {
    res.setHeader('Allow', expected);
    sendJson(res, 405, { error: `Method ${method || 'UNKNOWN'} not allowed. Use ${expected}.` });
    return false;
  }
  return true;
}
