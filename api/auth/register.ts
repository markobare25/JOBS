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
  signSessionToken,
  validatePassword,
} from '../_lib/http.js';
import {
  assertPersistentStoreConfigured,
  buildUserPayload,
  claimUserRecordIfNew,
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
    const body = await readJsonBody(req);

    const fullName = clamp(body.fullName, 120);
    const country = clamp(body.country, 80);
    const callingCodeRaw = clamp(body.phoneCode ?? body.callingCode, 10);
    const phoneRaw = clamp(body.phoneNumber ?? body.phone, 30);
    const companyName = clamp(body.companyName, 140);
    const email = normalizeEmail(body.email);
    const password = typeof body.password === 'string' ? body.password : '';
    const rawRole = typeof body.role === 'string' ? body.role.trim().toLowerCase() : 'job_seeker';
    // Accept 'hirer' or 'employer'; never allow self-assigning 'admin'
    const isHirer = rawRole === 'hirer' || rawRole === 'employer';
    const role: Role = isHirer ? 'employer' : 'job_seeker';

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
    const uid = makeId(isHirer ? 'emp' : 'usr');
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
      ...(isHirer ? { companyName: companyName || `${fullName} Company` } : {}),
      country,
      callingCode: cleanCode,
      phone: phoneRaw,
      phoneCode: cleanCode,
      phoneNumber: phoneRaw,
      role,
      accountStatus: 'active',
      profileCompleted: false,
      paymentStatus: isHirer ? 'exempt' : 'unpaid',
      emailVerified: true,
      lastLoginAt: now,
      createdAt: now,
      updatedAt: now,
    };

    const employerProfile = isHirer
      ? {
          uid,
          companyName: companyName || `${fullName} Company`,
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

    const sessionToken = signSessionToken({
      uid: user.uid,
      email: user.email,
      role: user.role,
    });
    setSessionCookie(req, res, sessionToken);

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
