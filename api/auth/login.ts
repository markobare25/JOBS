import type { VercelLikeRequest, VercelLikeResponse } from '../_lib/http.js';
import {
  handleOptions,
  isSafeCsrfRequest,
  isValidEmail,
  normalizeEmail,
  readJsonBody,
  requireMethod,
  sendJson,
  setSessionCookie,
  verifyPassword,
} from '../_lib/http.js';
import {
  assertPersistentStoreConfigured,
  buildUserPayload,
  createSessionRecord,
  ensureEnvAdminSeeded,
  findUserByEmail,
  PersistentStoreUnavailableError,
  saveUserRecord,
} from '../_lib/authStore.js';

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse): Promise<void> {
  if (handleOptions(req, res)) return;
  if (!requireMethod(req, res, 'POST')) return;
  if (!isSafeCsrfRequest(req)) {
    sendJson(res, 403, { error: 'Invalid request origin.' });
    return;
  }

  try {
    assertPersistentStoreConfigured();
    await ensureEnvAdminSeeded();
    const body = await readJsonBody(req);
    const email = normalizeEmail(body.email);
    const password = typeof body.password === 'string' ? body.password : '';

    if (!isValidEmail(email) || !password) {
      sendJson(res, 400, { error: 'Please enter your email address and password.' });
      return;
    }

    const user = await findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      sendJson(res, 401, { error: 'Incorrect email or password.' });
      return;
    }

    if (user.accountStatus === 'active') {
      const now = new Date().toISOString();
      user.lastLoginAt = now;
      user.updatedAt = now;
      await saveUserRecord(user);
    }

    const userAgent = typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : undefined;
    const rawToken = await createSessionRecord(user.uid, userAgent);
    setSessionCookie(req, res, rawToken);

    const payload = await buildUserPayload(user);
    sendJson(res, 200, payload);
  } catch (err) {
    if (err instanceof PersistentStoreUnavailableError) {
      sendJson(res, err.statusCode, { error: err.message });
      return;
    }
    console.error('[api/auth/login] Error:', err instanceof Error ? err.message : err);
    sendJson(res, 500, { error: 'Unable to sign in right now. Please try again.' });
  }
}
