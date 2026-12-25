import type { VercelLikeRequest, VercelLikeResponse } from '../_lib/http.js';
import {
  clamp,
  handleOptions,
  hashPassword,
  isSafeCsrfRequest,
  isValidEmail,
  isValidPhone,
  makeId,
  normalizeEmail,
  readJsonBody,
  requireMethod,
  sendJson,
  setSessionCookie,
  validatePassword,
} from '../_lib/http.js';
import {
  assertPersistentStoreConfigured,
  buildUserPayload,
  claimUserRecordIfNew,
  createSessionRecord,
  ensureEnvAdminSeeded,
  findUserByEmail,
  PersistentStoreUnavailableError,
  type Role,
  type StoredUser,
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

    const fullName = clamp(body.fullName, 120);
    const country = clamp(body.country, 80);
    const callingCodeRaw = clamp(body.callingCode ?? body.phoneCode, 10);
    const phoneRaw = clamp(body.phone ?? body.phoneNumber, 30);
    const email = normalizeEmail(body.email);
    const password = typeof body.password === 'string' ? body.password : '';
    const rawRole = typeof body.role === 'string' ? body.role.trim().toLowerCase() : 'job_seeker';
    // Prevent self-assigning admin role
    const role: Role = rawRole === 'employer' || rawRole === 'hirer' ? 'employer' : 'job_seeker';

    if (fullName.length < 2) {
      sendJson(res, 400, { error: 'Please enter your full name.' });
      return;
    }
    if (!country) {
      sendJson(res, 400, { error: 'Please select your country.' });
      return;
    }
    if (!isValidPhone(phoneRaw)) {
      sendJson(res, 400, { error: 'Please enter a valid phone number (7 to 15 digits).' });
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

    const existing = await findUserByEmail(email);
    if (existing) {
      sendJson(res, 409, {
        error: 'An account with this email already exists. Please sign in or reset your password.',
      });
      return;
    }

    const now = new Date().toISOString();
    const uid = makeId(role === 'employer' ? 'emp' : 'usr');
    const cleanCode = callingCodeRaw
      ? callingCodeRaw.startsWith('+')
        ? callingCodeRaw
        : `+${callingCodeRaw}`
      : '';

    const user: StoredUser = {
      uid,
      fullName,
      email,
      passwordHash: hashPassword(password),
      country,
      callingCode: cleanCode,
      phone: phoneRaw,
      phoneCode: cleanCode,
      phoneNumber: phoneRaw,
      role,
      accountStatus: 'active',
      profileCompleted: false,
      paymentStatus: role === 'employer' ? 'exempt' : 'unpaid',
      emailVerified: true,
      lastLoginAt: now,
      createdAt: now,
      updatedAt: now,
    };

    const employerProfile =
      role === 'employer'
        ? {
            uid,
            companyName: clamp(body.companyName || `${fullName} Company`, 140),
            country,
            physicalAddress: clamp(body.physicalAddress, 280),
            industry: clamp(body.industry || 'General Recruitment', 80),
            website: clamp(body.website, 240),
            contactName: fullName,
            contactEmail: email,
            contactPhone: `${cleanCode} ${phoneRaw}`.trim().slice(0, 30),
            verified: false,
            approvalStatus: 'not_submitted',
            createdAt: now,
            updatedAt: now,
          }
        : undefined;

    const created = await claimUserRecordIfNew(user, { employerProfile });
    if (!created) {
      sendJson(res, 409, {
        error: 'An account with this email already exists. Please sign in or reset your password.',
      });
      return;
    }

    const userAgent = typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : undefined;
    const rawToken = await createSessionRecord(uid, userAgent);
    setSessionCookie(req, res, rawToken);

    const payload = await buildUserPayload(user);
    sendJson(res, 201, payload);
  } catch (err) {
    if (err instanceof PersistentStoreUnavailableError) {
      sendJson(res, err.statusCode, { error: err.message });
      return;
    }
    console.error('[api/auth/register] Error:', err instanceof Error ? err.message : err);
    sendJson(res, 500, { error: 'Unable to create account right now. Please try again.' });
  }
}
