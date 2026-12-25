import type { VercelLikeRequest, VercelLikeResponse } from '../_lib/http.js';
import {
  clamp,
  handleOptions,
  hashPassword,
  isSafeCsrfRequest,
  isValidEmail,
  makeId,
  normalizeEmail,
  readJsonBody,
  requireMethod,
  sendJson,
  setSessionCookie,
  validatePassword,
} from '../_lib/http.js';
import {
  buildUserPayload,
  claimFirstAdminLock,
  createSessionRecord,
  findUserByEmail,
  hasAnyAdmin,
  releaseFirstAdminLock,
  saveUserRecord,
  type StoredAdminRole,
  type StoredUser,
} from '../_lib/authStore.js';

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse): Promise<void> {
  if (handleOptions(req, res)) return;
  if (!requireMethod(req, res, 'POST')) return;
  if (!isSafeCsrfRequest(req)) {
    sendJson(res, 403, { error: 'Invalid request origin.' });
    return;
  }

  let lockAcquired = false;
  try {
    const configuredViaEnv = Boolean(
      process.env.ADMIN_EMAIL?.trim() && process.env.ADMIN_PASSWORD?.trim()
    );
    if (configuredViaEnv || (await hasAnyAdmin())) {
      sendJson(res, 409, { error: 'An administrator account has already been configured.' });
      return;
    }

    const body = await readJsonBody(req);
    const fullName = clamp(body.fullName, 120);
    const email = normalizeEmail(body.email);
    const password = typeof body.password === 'string' ? body.password : '';

    if (fullName.length < 2) {
      sendJson(res, 400, { error: 'Please enter your full name.' });
      return;
    }
    if (!isValidEmail(email)) {
      sendJson(res, 400, { error: 'Please enter a valid email address.' });
      return;
    }
    const pwdIssue = validatePassword(password);
    if (pwdIssue) {
      sendJson(res, 400, { error: pwdIssue });
      return;
    }

    lockAcquired = await claimFirstAdminLock();
    if (!lockAcquired) {
      sendJson(res, 409, { error: 'An administrator account has already been configured.' });
      return;
    }

    const now = new Date().toISOString();
    const existing = await findUserByEmail(email);
    const user: StoredUser = existing
      ? {
          ...existing,
          fullName,
          role: 'admin',
          accountStatus: 'active',
          paymentStatus: 'exempt',
          emailVerified: true,
          passwordHash: hashPassword(password),
          updatedAt: now,
        }
      : {
          uid: makeId('adm'),
          fullName,
          email,
          passwordHash: hashPassword(password),
          country: clamp(body.country || 'Kenya', 80),
          callingCode: '',
          phone: '',
          phoneCode: '',
          phoneNumber: '',
          role: 'admin',
          accountStatus: 'active',
          profileCompleted: true,
          paymentStatus: 'exempt',
          emailVerified: true,
          lastLoginAt: now,
          createdAt: now,
          updatedAt: now,
        };

    const adminRole: StoredAdminRole = {
      uid: user.uid,
      email: user.email,
      fullName: user.fullName,
      role: 'super_admin',
      active: true,
      grantedByUid: user.uid,
      grantedByEmail: user.email,
      grantedAt: now,
    };

    await saveUserRecord(user, { adminRole });

    const userAgent = typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : undefined;
    const rawToken = await createSessionRecord(user.uid, userAgent);
    setSessionCookie(req, res, rawToken);

    const payload = await buildUserPayload(user);
    sendJson(res, 201, payload);
  } catch (err) {
    if (lockAcquired) {
      await releaseFirstAdminLock().catch(() => {});
    }
    console.error('[api/admin/setup-first-admin] Error:', err instanceof Error ? err.message : err);
    sendJson(res, 500, { error: 'Unable to create administrator account right now.' });
  }
}
