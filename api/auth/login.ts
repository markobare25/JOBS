import type { VercelLikeRequest, VercelLikeResponse } from '../_lib/http.js';
import {
  buildEnvAdminSessionPayload,
  handleOptions,
  isSafeCsrfRequest,
  isValidEmail,
  normalizeEmail,
  readJsonBody,
  requireMethod,
  sendJson,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
  verifyPrimaryAdminCredentials,
} from '../_lib/http.js';
import {
  assertPersistentStoreConfigured,
  buildUserPayload,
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
    const body = await readJsonBody(req);
    const email = normalizeEmail(body.email);
    const password = typeof body.password === 'string' ? body.password : '';

    if (!isValidEmail(email) || !password) {
      sendJson(res, 400, { error: 'Please enter your email address and password.' });
      return;
    }

    // 1. Primary administrator login verified strictly against env ADMIN_EMAIL / ADMIN_PASSWORD
    if (verifyPrimaryAdminCredentials(email, password)) {
      const adminToken = signSessionToken({
        uid: 'env-admin',
        email,
        role: 'admin',
      });
      setSessionCookie(req, res, adminToken);
      sendJson(res, 200, buildEnvAdminSessionPayload(email));
      return;
    }

    // 2. Registered Job Seeker / Hirer login from persistent Redis hash `terralink:users`
    assertPersistentStoreConfigured();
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

    const sessionToken = signSessionToken({
      uid: user.uid,
      email: user.email,
      role: user.role,
    });
    setSessionCookie(req, res, sessionToken);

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
