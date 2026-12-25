import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { Express, NextFunction, Request, Response } from 'express';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'terralink-db.json');
const SESSION_COOKIE = 'terralink_session';
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const RESET_TTL_MS = 30 * 60 * 1000; // 30 minutes
const DEFAULT_FEE_USD = 10;

export type Role = 'job_seeker' | 'employer' | 'admin';
export type AccountStatus = 'active' | 'suspended' | 'pending_review';
export type PaymentStatus = 'unpaid' | 'pending' | 'paid' | 'exempt';

export interface StoredUser {
  uid: string;
  fullName: string;
  email: string;
  passwordHash: string;
  country: string;
  callingCode: string;
  phone: string;
  phoneCode: string;
  phoneNumber: string;
  role: Role;
  accountStatus: AccountStatus;
  profileCompleted: boolean;
  paymentStatus: PaymentStatus;
  emailVerified: boolean;
  suspendedReason?: string;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoredSession {
  tokenHash: string;
  uid: string;
  createdAt: string;
  expiresAt: string;
  userAgent?: string;
}

export interface StoredResetToken {
  tokenHash: string;
  uid: string;
  expiresAt: string;
  used: boolean;
  createdAt: string;
}

export interface StoredAdminRole {
  uid: string;
  email: string;
  fullName?: string;
  role: 'super_admin' | 'admin';
  active: boolean;
  grantedByUid?: string;
  grantedByEmail?: string;
  grantedAt: string;
}

export interface StoredAuditLog {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  details?: string;
  createdAt: string;
}

interface DatabaseSchema {
  users: Record<string, StoredUser>;
  job_seekers: Record<string, Record<string, unknown>>;
  employers: Record<string, Record<string, unknown>>;
  applications: Record<string, unknown>[];
  saved_opportunities: Record<string, unknown>[];
  payments: Record<string, unknown>[];
  notifications: Record<string, unknown>[];
  documents: Record<string, unknown>[];
  listing_reports: Record<string, unknown>[];
  jobs: Record<string, unknown>[];
  company_verifications: Record<string, unknown>[];
  messages: Record<string, unknown>[];
  admin_roles: Record<string, StoredAdminRole>;
  admin_audit_logs: StoredAuditLog[];
  sessions: Record<string, StoredSession>;
  password_resets: Record<string, StoredResetToken>;
}

const EMPTY_DB: DatabaseSchema = {
  users: {},
  job_seekers: {},
  employers: {},
  applications: [],
  saved_opportunities: [],
  payments: [],
  notifications: [],
  documents: [],
  listing_reports: [],
  jobs: [],
  company_verifications: [],
  messages: [],
  admin_roles: {},
  admin_audit_logs: [],
  sessions: {},
  password_resets: {},
};

let dbCache: DatabaseSchema | null = null;

function ensureDbLoaded(): DatabaseSchema {
  if (dbCache) return dbCache;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
      dbCache = {
        ...EMPTY_DB,
        ...parsed,
        users: parsed.users || {},
        job_seekers: parsed.job_seekers || {},
        employers: parsed.employers || {},
        applications: Array.isArray(parsed.applications) ? parsed.applications : [],
        saved_opportunities: Array.isArray(parsed.saved_opportunities) ? parsed.saved_opportunities : [],
        payments: Array.isArray(parsed.payments) ? parsed.payments : [],
        notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
        documents: Array.isArray(parsed.documents) ? parsed.documents : [],
        listing_reports: Array.isArray(parsed.listing_reports) ? parsed.listing_reports : [],
        jobs: Array.isArray(parsed.jobs) ? parsed.jobs : [],
        company_verifications: Array.isArray(parsed.company_verifications) ? parsed.company_verifications : [],
        messages: Array.isArray(parsed.messages) ? parsed.messages : [],
        admin_roles: parsed.admin_roles || {},
        admin_audit_logs: Array.isArray(parsed.admin_audit_logs) ? parsed.admin_audit_logs : [],
        sessions: parsed.sessions || {},
        password_resets: parsed.password_resets || {},
      };
      return dbCache;
    } catch (err) {
      console.error('Failed to read auth DB, initializing empty store:', err);
    }
  }
  dbCache = structuredClone(EMPTY_DB);
  saveDb();
  return dbCache;
}

function saveDb(): void {
  if (!dbCache) return;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(dbCache, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpFile, DB_FILE);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${crypto.randomBytes(6).toString('hex')}`;
}

function clamp(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().slice(0, maxLen);
}

function normalizeEmail(raw: unknown): string {
  return clamp(raw, 160).toLowerCase();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^0-9]/g, '');
  return digits.length >= 7 && digits.length <= 15 && phone.length <= 30;
}

function validatePassword(password: string): string | null {
  if (typeof password !== 'string' || password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must include both letters and numbers.';
  }
  return null;
}

function sanitizeUser(u: StoredUser) {
  return {
    uid: u.uid,
    fullName: u.fullName,
    email: u.email,
    country: u.country,
    callingCode: u.callingCode,
    phone: u.phone,
    phoneCode: u.phoneCode,
    phoneNumber: u.phoneNumber,
    role: u.role,
    accountStatus: u.accountStatus,
    profileCompleted: u.profileCompleted,
    paymentStatus: u.paymentStatus,
    emailVerified: u.emailVerified,
    suspendedReason: u.suspendedReason || '',
    lastLoginAt: u.lastLoginAt || null,
    createdAt: u.createdAt,
    updatedAt: u.updatedAt,
  };
}

function findUserByEmail(db: DatabaseSchema, email: string): StoredUser | undefined {
  const normalized = email.trim().toLowerCase();
  return Object.values(db.users).find((u) => u.email.toLowerCase() === normalized);
}

function isUserAdmin(db: DatabaseSchema, user: StoredUser): boolean {
  if (user.role === 'admin') return true;
  const roleRec = db.admin_roles[user.uid];
  return Boolean(roleRec && roleRec.active);
}

function hasAnyAdmin(db: DatabaseSchema): boolean {
  if (Object.values(db.users).some((u) => u.role === 'admin')) return true;
  return Object.values(db.admin_roles).some((r) => r.active);
}

function ensureEnvAdminSeeded(): void {
  const envEmail = normalizeEmail(process.env.ADMIN_EMAIL);
  const envPassword = typeof process.env.ADMIN_PASSWORD === 'string' ? process.env.ADMIN_PASSWORD : '';
  if (!envEmail || !isValidEmail(envEmail) || envPassword.length < 8) return;

  const db = ensureDbLoaded();
  const existing = findUserByEmail(db, envEmail);
  const now = new Date().toISOString();
  if (existing) {
    existing.role = 'admin';
    existing.accountStatus = 'active';
    existing.paymentStatus = 'exempt';
    existing.emailVerified = true;
    existing.passwordHash = hashPassword(envPassword);
    existing.updatedAt = now;
    db.admin_roles[existing.uid] = {
      uid: existing.uid,
      email: existing.email,
      fullName: existing.fullName,
      role: 'super_admin',
      active: true,
      grantedByUid: 'system',
      grantedByEmail: 'env',
      grantedAt: now,
    };
  } else {
    const uid = makeId('adm');
    db.users[uid] = {
      uid,
      fullName: 'Terralink Administrator',
      email: envEmail,
      passwordHash: hashPassword(envPassword),
      country: 'Kenya',
      callingCode: '+254',
      phone: '',
      phoneCode: '+254',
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
    db.admin_roles[uid] = {
      uid,
      email: envEmail,
      fullName: 'Terralink Administrator',
      role: 'super_admin',
      active: true,
      grantedByUid: 'system',
      grantedByEmail: 'env',
      grantedAt: now,
    };
  }
  saveDb();
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

function isHttpsRequest(req: Request): boolean {
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string' && proto.split(',')[0].trim() === 'https') return true;
  return Boolean(req.secure);
}

function setSessionCookie(req: Request, res: Response, rawToken: string): void {
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(rawToken)}`,
    'HttpOnly',
    'Path=/',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  ];
  if (isHttpsRequest(req) || process.env.NODE_ENV === 'production') {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req: Request, res: Response): void {
  const parts = [`${SESSION_COOKIE}=`, 'HttpOnly', 'Path=/', 'Max-Age=0'];
  if (isHttpsRequest(req) || process.env.NODE_ENV === 'production') {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function createSession(db: DatabaseSchema, req: Request, res: Response, uid: string): void {
  const now = Date.now();
  // Clean expired sessions opportunistically
  for (const [key, sess] of Object.entries(db.sessions)) {
    if (Date.parse(sess.expiresAt) < now) {
      delete db.sessions[key];
    }
  }
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = sha256(rawToken);
  db.sessions[tokenHash] = {
    tokenHash,
    uid,
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + SESSION_TTL_MS).toISOString(),
    userAgent: clamp(req.headers['user-agent'], 160),
  };
  saveDb();
  setSessionCookie(req, res, rawToken);
}

function getAuthenticatedUser(req: Request): { user: StoredUser; sessionHash: string } | null {
  const cookies = parseCookies(req.headers.cookie);
  const rawToken = cookies[SESSION_COOKIE];
  if (!rawToken || rawToken.length < 32) return null;

  const db = ensureDbLoaded();
  const tokenHash = sha256(rawToken);
  const session = db.sessions[tokenHash];
  if (!session) return null;
  if (Date.parse(session.expiresAt) < Date.now()) {
    delete db.sessions[tokenHash];
    saveDb();
    return null;
  }
  const user = db.users[session.uid];
  if (!user) {
    delete db.sessions[tokenHash];
    saveDb();
    return null;
  }
  return { user, sessionHash: tokenHash };
}

function isSafeCsrfRequest(req: Request): boolean {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return true;
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') return true;
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '').toString().split(',')[0].trim();
  if (!origin) return true; // Non-browser curl/server clients
  try {
    const parsed = new URL(origin);
    return parsed.host === host;
  } catch {
    return false;
  }
}

function appendAuditLog(
  db: DatabaseSchema,
  actor: StoredUser,
  action: string,
  targetType: string,
  targetId: string,
  details?: string
): void {
  db.admin_audit_logs.unshift({
    id: makeId('alog'),
    actorUid: actor.uid,
    actorEmail: actor.email,
    action: clamp(action, 140),
    targetType: clamp(targetType, 60),
    targetId: clamp(targetId, 128),
    details: details ? clamp(details, 600) : undefined,
    createdAt: new Date().toISOString(),
  });
  if (db.admin_audit_logs.length > 500) {
    db.admin_audit_logs.length = 500;
  }
}

async function sendResetEmailIfConfigured(toEmail: string, resetLink: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return false;
  const from = process.env.RESEND_FROM_EMAIL?.trim() || 'Terralink Careers <noreply@terralinkcareers.com>';
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [toEmail],
        subject: 'Reset your Terralink Careers password',
        text: `Use this link to reset your password (expires in 30 minutes): ${resetLink}`,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

function buildUserPayload(db: DatabaseSchema, user: StoredUser) {
  const isAdmin = isUserAdmin(db, user);
  const adminRole = db.admin_roles[user.uid]?.active ? db.admin_roles[user.uid] : null;
  const seekerProfile = user.role === 'job_seeker' ? db.job_seekers[user.uid] || null : null;
  const employerProfile = user.role === 'employer' ? db.employers[user.uid] || null : null;
  return {
    user: sanitizeUser(user),
    seekerProfile,
    employerProfile,
    isAdmin,
    adminRole,
  };
}

export function registerAuthAndDbRoutes(app: Express): void {
  ensureDbLoaded();
  ensureEnvAdminSeeded();

  // CSRF check middleware for mutating cookie-authenticated requests
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    if (!isSafeCsrfRequest(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    next();
  });

  const requireAuth = (req: Request, res: Response, next: NextFunction) => {
    const auth = getAuthenticatedUser(req);
    if (!auth) {
      res.status(401).json({ error: 'Please sign in to continue.' });
      return;
    }
    (req as Request & { authUser?: StoredUser; sessionHash?: string }).authUser = auth.user;
    (req as Request & { authUser?: StoredUser; sessionHash?: string }).sessionHash = auth.sessionHash;
    next();
  };

  const requireActive = (req: Request, res: Response, next: NextFunction) => {
    const user = (req as Request & { authUser?: StoredUser }).authUser;
    const db = ensureDbLoaded();
    if (!user) {
      res.status(401).json({ error: 'Please sign in to continue.' });
      return;
    }
    if (!isUserAdmin(db, user) && user.accountStatus === 'suspended') {
      res.status(403).json({ error: 'Your account is suspended. Please contact support.' });
      return;
    }
    next();
  };

  const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
    const auth = getAuthenticatedUser(req);
    if (!auth) {
      res.status(401).json({ error: 'Administrator sign-in required.' });
      return;
    }
    const db = ensureDbLoaded();
    if (!isUserAdmin(db, auth.user)) {
      res.status(403).json({ error: 'Administrator permissions required.' });
      return;
    }
    (req as Request & { authUser?: StoredUser }).authUser = auth.user;
    next();
  };

  // --- AUTH ---
  app.get('/api/auth/me', (req: Request, res: Response) => {
    const auth = getAuthenticatedUser(req);
    if (!auth) {
      res.status(200).json({ user: null, seekerProfile: null, employerProfile: null, isAdmin: false, adminRole: null });
      return;
    }
    const db = ensureDbLoaded();
    res.status(200).json(buildUserPayload(db, auth.user));
  });

  app.get('/api/auth/users', requireAdmin, (_req: Request, res: Response) => {
    const db = ensureDbLoaded();
    const users = Object.values(db.users)
      .map(sanitizeUser)
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    res.status(200).json({ users });
  });

  app.post('/api/auth/register', (req: Request, res: Response) => {
    const db = ensureDbLoaded();
    const body = req.body as Record<string, unknown>;
    const fullName = clamp(body.fullName, 120);
    const country = clamp(body.country, 80);
    const callingCode = clamp(body.callingCode, 10);
    const phone = clamp(body.phone, 30);
    const email = normalizeEmail(body.email);
    const password = typeof body.password === 'string' ? body.password : '';
    const role: Role = body.role === 'employer' ? 'employer' : 'job_seeker';

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!country) {
      res.status(400).json({ error: 'Please select your country.' });
      return;
    }
    if (!isValidPhone(phone)) {
      res.status(400).json({ error: 'Please enter a valid phone number (7 to 15 digits).' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const pwdIssue = validatePassword(password);
    if (pwdIssue) {
      res.status(400).json({ error: pwdIssue });
      return;
    }
    if (findUserByEmail(db, email)) {
      res.status(409).json({ error: 'An account with this email already exists. Please sign in or reset your password.' });
      return;
    }

    const now = new Date().toISOString();
    const uid = makeId(role === 'employer' ? 'emp' : 'usr');
    const cleanCode = callingCode ? (callingCode.startsWith('+') ? callingCode : `+${callingCode}`) : '';

    const user: StoredUser = {
      uid,
      fullName,
      email,
      passwordHash: hashPassword(password),
      country,
      callingCode: cleanCode,
      phone,
      phoneCode: cleanCode,
      phoneNumber: phone,
      role,
      accountStatus: 'active',
      profileCompleted: false,
      paymentStatus: role === 'employer' ? 'exempt' : 'unpaid',
      emailVerified: true,
      lastLoginAt: now,
      createdAt: now,
      updatedAt: now,
    };

    db.users[uid] = user;

    if (role === 'employer') {
      db.employers[uid] = {
        uid,
        companyName: clamp(body.companyName || `${fullName} Company`, 140),
        country,
        physicalAddress: clamp(body.physicalAddress, 280),
        industry: clamp(body.industry || 'General Recruitment', 80),
        website: clamp(body.website, 240),
        contactName: fullName,
        contactEmail: email,
        contactPhone: `${cleanCode} ${phone}`.trim().slice(0, 30),
        verified: false,
        approvalStatus: 'not_submitted',
        createdAt: now,
        updatedAt: now,
      };
    }

    db.notifications.unshift({
      id: makeId('notif'),
      userId: uid,
      title: role === 'employer' ? 'Welcome to Terralink Careers (Employer)' : 'Welcome to Terralink Careers',
      body:
        role === 'employer'
          ? 'Your employer account is free. Submit your company verification documents to unlock job posting.'
          : 'Your account is ready. Complete your employment profile to apply for international opportunities.',
      type: 'account',
      read: false,
      createdAt: now,
    });

    createSession(db, req, res, uid);
    res.status(201).json(buildUserPayload(db, user));
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const db = ensureDbLoaded();
    const body = req.body as Record<string, unknown>;
    const email = normalizeEmail(body.email);
    const password = typeof body.password === 'string' ? body.password : '';

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'Please enter your email address and password.' });
      return;
    }

    const user = findUserByEmail(db, email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Incorrect email or password.' });
      return;
    }

    if (user.accountStatus === 'active') {
      user.lastLoginAt = new Date().toISOString();
      user.updatedAt = user.lastLoginAt;
    }
    createSession(db, req, res, user.uid);
    res.status(200).json(buildUserPayload(db, user));
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    const cookies = parseCookies(req.headers.cookie);
    const rawToken = cookies[SESSION_COOKIE];
    if (rawToken) {
      const db = ensureDbLoaded();
      const tokenHash = sha256(rawToken);
      if (db.sessions[tokenHash]) {
        delete db.sessions[tokenHash];
        saveDb();
      }
    }
    clearSessionCookie(req, res);
    res.status(200).json({ ok: true });
  });

  app.post('/api/auth/forgot-password', async (req: Request, res: Response) => {
    const db = ensureDbLoaded();
    const email = normalizeEmail((req.body as Record<string, unknown>)?.email);
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const user = findUserByEmail(db, email);
    let emailSent = false;
    if (user) {
      const rawToken = crypto.randomBytes(24).toString('hex');
      const tokenHash = sha256(rawToken);
      const now = Date.now();
      db.password_resets[tokenHash] = {
        tokenHash,
        uid: user.uid,
        expiresAt: new Date(now + RESET_TTL_MS).toISOString(),
        used: false,
        createdAt: new Date(now).toISOString(),
      };
      saveDb();

      const origin =
        process.env.APP_URL?.trim() ||
        `${isHttpsRequest(req) ? 'https' : 'http'}://${req.headers['x-forwarded-host'] || req.headers.host}`;
      const resetLink = `${origin}/login?resetToken=${rawToken}`;
      emailSent = await sendResetEmailIfConfigured(user.email, resetLink);
    }

    res.status(200).json({
      ok: true,
      emailDeliveryConfigured: Boolean(process.env.RESEND_API_KEY?.trim()),
      emailSent,
      message: process.env.RESEND_API_KEY?.trim()
        ? 'If an account exists for that email, a password reset link has been sent.'
        : 'Password reset request logged. Automated email delivery is not configured on this server yet — please contact an administrator for a one-time reset code.',
    });
  });

  app.post('/api/auth/reset-password', (req: Request, res: Response) => {
    const db = ensureDbLoaded();
    const body = req.body as Record<string, unknown>;
    const token = clamp(body.token, 128);
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
    if (!token) {
      res.status(400).json({ error: 'Reset token is required.' });
      return;
    }
    const pwdIssue = validatePassword(newPassword);
    if (pwdIssue) {
      res.status(400).json({ error: pwdIssue });
      return;
    }

    const tokenHash = sha256(token);
    const rec = db.password_resets[tokenHash];
    if (!rec || rec.used || Date.parse(rec.expiresAt) < Date.now()) {
      res.status(400).json({ error: 'This reset code is invalid or has expired.' });
      return;
    }

    const user = db.users[rec.uid];
    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }

    user.passwordHash = hashPassword(newPassword);
    user.updatedAt = new Date().toISOString();
    rec.used = true;

    // Revoke existing sessions for security
    for (const [k, s] of Object.entries(db.sessions)) {
      if (s.uid === user.uid) delete db.sessions[k];
    }
    saveDb();
    res.status(200).json({ ok: true, message: 'Password updated. You can now sign in with your new password.' });
  });

  // --- PUBLIC JOBS ---
  app.get('/api/public/jobs', (_req: Request, res: Response) => {
    const db = ensureDbLoaded();
    const approved = db.jobs.filter((j) => j.approvalStatus === 'approved').slice(0, 500);
    res.status(200).json({ jobs: approved });
  });

  // --- SEEKER / USER DATA ---
  app.get('/api/me/dashboard', requireAuth, (req: Request, res: Response) => {
    const user = (req as Request & { authUser: StoredUser }).authUser;
    const db = ensureDbLoaded();
    res.status(200).json({
      applications: db.applications.filter((a) => a.seekerId === user.uid).slice(0, 100),
      notifications: db.notifications.filter((n) => n.userId === user.uid).slice(0, 50),
      savedOpportunities: db.saved_opportunities.filter((s) => s.ownerId === user.uid).slice(0, 100),
      payments: db.payments.filter((p) => p.userId === user.uid).slice(0, 50),
    });
  });

  app.put('/api/profile/seeker', requireAuth, requireActive, (req: Request, res: Response) => {
    const user = (req as Request & { authUser: StoredUser }).authUser;
    const db = ensureDbLoaded();
    const body = req.body as Record<string, unknown>;
    const now = new Date().toISOString();
    const existing = db.job_seekers[user.uid];

    const profile: Record<string, unknown> = {
      uid: user.uid,
      fullName: clamp(body.fullName, 120),
      dateOfBirth: clamp(body.dateOfBirth, 20),
      gender: clamp(body.gender, 32),
      nationality: clamp(body.nationality, 80),
      countryOfResidence: clamp(body.countryOfResidence, 80),
      phone: clamp(body.phone, 30),
      email: normalizeEmail(body.email) || user.email,
      currentLocation: clamp(body.currentLocation, 120),
      jobCategory: clamp(body.jobCategory, 80),
      preferredJobTitle: clamp(body.preferredJobTitle, 120),
      yearsExperience: clamp(body.yearsExperience, 30),
      employmentStatus: clamp(body.employmentStatus, 60),
      educationLevel: clamp(body.educationLevel, 80),
      fieldOfStudy: clamp(body.fieldOfStudy, 120),
      qualifications: clamp(body.qualifications, 1000),
      skills: clamp(body.skills, 800),
      languages: clamp(body.languages, 240),
      employmentPreferences: clamp(body.employmentPreferences, 240),
      preferredCountries: clamp(body.preferredCountries, 300),
      previousEmployment: clamp(body.previousEmployment, 1500),
      preferredDestination: clamp(body.preferredDestination, 80),
      expectedSalary: clamp(body.expectedSalary, 60),
      availability: clamp(body.availability, 60),
      cvFileName: clamp(body.cvFileName, 200),
      cvUrl: clamp(body.cvUrl, 600),
      academicCertificatesFileName: clamp(body.academicCertificatesFileName, 200),
      professionalCertificatesFileName: clamp(body.professionalCertificatesFileName, 200),
      passportNoticeAccepted: Boolean(body.passportNoticeAccepted),
      createdAt: (existing?.createdAt as string) || now,
      updatedAt: now,
    };

    db.job_seekers[user.uid] = profile;
    user.fullName = (profile.fullName as string) || user.fullName;
    user.country = (profile.countryOfResidence as string) || user.country;
    user.profileCompleted = true;
    user.updatedAt = now;

    db.notifications.unshift({
      id: makeId('notif'),
      userId: user.uid,
      title: 'Employment profile submitted',
      body: 'Your profile is saved and synced across all your devices.',
      type: 'profile',
      read: false,
      createdAt: now,
    });

    saveDb();
    res.status(200).json({ ok: true, seekerProfile: profile, user: sanitizeUser(user) });
  });

  app.post('/api/documents', requireAuth, requireActive, (req: Request, res: Response) => {
    const user = (req as Request & { authUser: StoredUser }).authUser;
    const db = ensureDbLoaded();
    const body = req.body as Record<string, unknown>;
    const docRec = {
      id: makeId('doc'),
      ownerId: user.uid,
      ownerName: clamp(body.ownerName || user.fullName, 120),
      docType: clamp(body.docType, 40),
      fileName: clamp(body.fileName, 200),
      mimeType: clamp(body.mimeType, 100),
      sizeBytes: Math.min(Math.max(Number(body.sizeBytes) || 0, 0), 10485760),
      storagePath: clamp(body.storagePath, 300),
      downloadUrl: clamp(body.downloadUrl, 600),
      status: 'uploaded',
      createdAt: new Date().toISOString(),
    };
    db.documents.unshift(docRec);
    saveDb();
    res.status(201).json({ ok: true, document: docRec });
  });

  app.post('/api/saved-opportunities', requireAuth, requireActive, (req: Request, res: Response) => {
    const user = (req as Request & { authUser: StoredUser }).authUser;
    const db = ensureDbLoaded();
    const body = req.body as Record<string, unknown>;
    const oppId = clamp(body.opportunityId, 160);
    if (!oppId) {
      res.status(400).json({ error: 'opportunityId is required.' });
      return;
    }
    const existing = db.saved_opportunities.find(
      (s) => s.ownerId === user.uid && s.opportunityId === oppId
    );
    if (existing) {
      res.status(200).json({ ok: true, item: existing });
      return;
    }
    const item = {
      id: makeId('sav'),
      ownerId: user.uid,
      opportunityId: oppId,
      opportunityType: clamp(body.opportunityType || 'job', 40),
      title: clamp(body.title, 180),
      organization: clamp(body.organization, 140),
      country: clamp(body.country, 80),
      url: clamp(body.url, 600),
      sourceName: clamp(body.sourceName, 80),
      createdAt: new Date().toISOString(),
    };
    db.saved_opportunities.unshift(item);
    saveDb();
    res.status(201).json({ ok: true, item });
  });

  app.delete('/api/saved-opportunities/:id', requireAuth, (req: Request, res: Response) => {
    const user = (req as Request & { authUser: StoredUser }).authUser;
    const db = ensureDbLoaded();
    const idx = db.saved_opportunities.findIndex(
      (s) => s.id === req.params.id && (s.ownerId === user.uid || isUserAdmin(db, user))
    );
    if (idx === -1) {
      res.status(404).json({ error: 'Saved item not found.' });
      return;
    }
    db.saved_opportunities.splice(idx, 1);
    saveDb();
    res.status(200).json({ ok: true });
  });

  app.post('/api/applications', requireAuth, requireActive, (req: Request, res: Response) => {
    const user = (req as Request & { authUser: StoredUser }).authUser;
    const db = ensureDbLoaded();
    if (user.role !== 'job_seeker') {
      res.status(403).json({ error: 'Only job seeker accounts can submit applications.' });
      return;
    }
    if (user.paymentStatus !== 'paid' && user.paymentStatus !== 'exempt') {
      res.status(402).json({ error: 'Please complete the one-time agency fee payment before applying.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const jobId = clamp(body.jobId, 128);
    if (!jobId) {
      res.status(400).json({ error: 'jobId is required.' });
      return;
    }
    const dup = db.applications.find((a) => a.seekerId === user.uid && a.jobId === jobId);
    if (dup) {
      res.status(409).json({ error: 'You have already submitted an application for this listing.' });
      return;
    }
    const now = new Date().toISOString();
    const appRec = {
      id: makeId('app'),
      jobId,
      jobTitle: clamp(body.jobTitle, 140),
      companyName: clamp(body.companyName, 140),
      destinationCountry: clamp(body.destinationCountry, 80),
      employerId: clamp(body.employerId || 'terralink-agency', 128),
      seekerId: user.uid,
      seekerName: clamp(body.seekerName || user.fullName, 120),
      seekerEmail: user.email,
      seekerCountry: clamp(body.seekerCountry || user.country, 80),
      seekerJobTitle: clamp(body.seekerJobTitle, 120),
      yearsExperience: clamp(body.yearsExperience, 30),
      cvFileName: clamp(body.cvFileName, 200),
      cvUrl: clamp(body.cvUrl, 600),
      coverNote: clamp(body.coverNote, 1500),
      applicationType: body.applicationType === 'scholarship' ? 'scholarship' : 'job',
      sourceName: clamp(body.sourceName, 120),
      status: 'submitted',
      createdAt: now,
      updatedAt: now,
    };
    db.applications.unshift(appRec);
    db.notifications.unshift({
      id: makeId('notif'),
      userId: user.uid,
      title: 'Application submitted',
      body: `Your application for "${appRec.jobTitle}" has been recorded.`,
      type: 'application',
      read: false,
      createdAt: now,
    });
    saveDb();
    res.status(201).json({ ok: true, application: appRec });
  });

  app.patch('/api/notifications/:id/read', requireAuth, (req: Request, res: Response) => {
    const user = (req as Request & { authUser: StoredUser }).authUser;
    const db = ensureDbLoaded();
    const notif = db.notifications.find((n) => n.id === req.params.id && n.userId === user.uid);
    if (!notif) {
      res.status(404).json({ error: 'Notification not found.' });
      return;
    }
    notif.read = true;
    saveDb();
    res.status(200).json({ ok: true });
  });

  app.post('/api/listing-reports', requireAuth, requireActive, (req: Request, res: Response) => {
    const user = (req as Request & { authUser: StoredUser }).authUser;
    const db = ensureDbLoaded();
    const body = req.body as Record<string, unknown>;
    const report = {
      id: makeId('rpt'),
      reporterId: user.uid,
      opportunityId: clamp(body.opportunityId, 160),
      opportunityTitle: clamp(body.opportunityTitle, 180),
      sourceName: clamp(body.sourceName || 'Platform', 80),
      reason: clamp(body.reason, 120),
      details: clamp(body.details, 1000),
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    db.listing_reports.unshift(report);
    saveDb();
    res.status(201).json({ ok: true, report });
  });

  // --- PAYMENTS ---
  app.get('/api/payments/mine', requireAuth, (req: Request, res: Response) => {
    const user = (req as Request & { authUser: StoredUser }).authUser;
    const db = ensureDbLoaded();
    res.status(200).json({
      payments: db.payments.filter((p) => p.userId === user.uid).slice(0, 50),
    });
  });

  app.post('/api/payments', requireAuth, requireActive, (req: Request, res: Response) => {
    const user = (req as Request & { authUser: StoredUser }).authUser;
    const db = ensureDbLoaded();
    if (user.role !== 'job_seeker') {
      res.status(403).json({ error: 'Only job seeker accounts pay the agency fee.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const reference = clamp(body.reference, 80);
    if (reference.length < 4) {
      res.status(400).json({ error: 'Please provide a valid transaction reference.' });
      return;
    }
    const now = new Date().toISOString();
    const payment = {
      id: makeId('pay'),
      reference,
      userId: user.uid,
      userName: user.fullName,
      userEmail: user.email,
      country: clamp(body.country || user.country, 80),
      usdAmount: Math.min(Math.max(Number(body.usdAmount) || DEFAULT_FEE_USD, 0), 1000),
      localAmount: Math.min(Math.max(Number(body.localAmount) || DEFAULT_FEE_USD, 0), 10000000),
      currency: clamp(body.currency || 'USD', 10),
      exchangeRate: Math.max(Number(body.exchangeRate) || 1, 0.0001),
      rateDate: clamp(body.rateDate || now, 40),
      method: clamp(body.method, 60),
      provider: clamp(body.provider || 'manual', 40),
      status: 'pending', // Never allow client to self-confirm payments
      proofUrl: clamp(body.proofUrl, 600) || undefined,
      proofNote: clamp(body.proofNote, 600) || undefined,
      createdAt: now,
      updatedAt: now,
    };
    db.payments.unshift(payment);
    if (user.paymentStatus === 'unpaid') {
      user.paymentStatus = 'pending';
      user.updatedAt = now;
    }
    saveDb();
    res.status(201).json({ ok: true, payment });
  });

  // --- EMPLOYER DATA ---
  app.get('/api/employer/dashboard', requireAuth, (req: Request, res: Response) => {
    const user = (req as Request & { authUser: StoredUser }).authUser;
    const db = ensureDbLoaded();
    if (user.role !== 'employer' && !isUserAdmin(db, user)) {
      res.status(403).json({ error: 'Employer access required.' });
      return;
    }
    res.status(200).json({
      jobs: db.jobs.filter((j) => j.employerId === user.uid),
      applications: db.applications.filter((a) => a.employerId === user.uid),
      messages: db.messages.filter((m) => m.senderId === user.uid || m.recipientId === user.uid),
      verifications: db.company_verifications.filter((v) => v.employerId === user.uid),
    });
  });

  app.put('/api/profile/employer', requireAuth, requireActive, (req: Request, res: Response) => {
    const user = (req as Request & { authUser: StoredUser }).authUser;
    const db = ensureDbLoaded();
    if (user.role !== 'employer' && !isUserAdmin(db, user)) {
      res.status(403).json({ error: 'Employer access required.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const existing = db.employers[user.uid] || {};
    const now = new Date().toISOString();
    const updated: Record<string, unknown> = {
      ...existing,
      uid: user.uid,
      companyName: clamp(body.companyName ?? existing.companyName, 140),
      country: clamp(body.country ?? existing.country, 80),
      city: clamp(body.city ?? existing.city, 80),
      physicalAddress: clamp(body.physicalAddress ?? existing.physicalAddress, 280),
      industry: clamp(body.industry ?? existing.industry, 80),
      website: clamp(body.website ?? existing.website, 240),
      description: clamp(body.description ?? existing.description, 1500),
      contactName: clamp(body.contactName ?? existing.contactName ?? user.fullName, 120),
      contactPosition: clamp(body.contactPosition ?? existing.contactPosition, 100),
      contactEmail: clamp(body.contactEmail ?? existing.contactEmail ?? user.email, 160),
      contactPhone: clamp(body.contactPhone ?? existing.contactPhone, 30),
      registrationNumber: clamp(body.registrationNumber ?? existing.registrationNumber, 80),
      businessLicenseNumber: clamp(body.businessLicenseNumber ?? existing.businessLicenseNumber, 80),
      logoUrl: clamp(body.logoUrl ?? existing.logoUrl, 600),
      verified: Boolean(existing.verified), // Cannot self-verify
      approvalStatus: existing.approvalStatus || 'not_submitted',
      createdAt: existing.createdAt || now,
      updatedAt: now,
    };
    db.employers[user.uid] = updated;
    saveDb();
    res.status(200).json({ ok: true, employerProfile: updated });
  });

  app.post('/api/employer/verifications', requireAuth, requireActive, (req: Request, res: Response) => {
    const user = (req as Request & { authUser: StoredUser }).authUser;
    const db = ensureDbLoaded();
    if (user.role !== 'employer' && !isUserAdmin(db, user)) {
      res.status(403).json({ error: 'Employer access required.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const now = new Date().toISOString();
    const existingIdx = db.company_verifications.findIndex((v) => v.employerId === user.uid);
    const rec: Record<string, unknown> = {
      id: (existingIdx >= 0 ? db.company_verifications[existingIdx].id : makeId('ver')) as string,
      employerId: user.uid,
      registeredCompanyName: clamp(body.registeredCompanyName, 140),
      countryOfRegistration: clamp(body.countryOfRegistration, 80),
      registrationNumber: clamp(body.registrationNumber, 80),
      businessLicenseNumber: clamp(body.businessLicenseNumber, 80),
      physicalAddress: clamp(body.physicalAddress, 280),
      website: clamp(body.website, 240),
      officialBusinessEmail: clamp(body.officialBusinessEmail, 160),
      contactPerson: clamp(body.contactPerson, 120),
      contactPosition: clamp(body.contactPosition, 100),
      businessPhone: clamp(body.businessPhone, 30),
      registrationCertFileName: clamp(body.registrationCertFileName, 200),
      registrationCertUrl: clamp(body.registrationCertUrl, 600),
      businessLicenseFileName: clamp(body.businessLicenseFileName, 200),
      businessLicenseUrl: clamp(body.businessLicenseUrl, 600),
      otherDocFileName: clamp(body.otherDocFileName, 200),
      otherDocUrl: clamp(body.otherDocUrl, 600),
      status: 'pending',
      createdAt: existingIdx >= 0 ? db.company_verifications[existingIdx].createdAt : now,
      updatedAt: now,
    };
    if (existingIdx >= 0) db.company_verifications[existingIdx] = rec;
    else db.company_verifications.unshift(rec);
    if (db.employers[user.uid]) {
      db.employers[user.uid].approvalStatus = 'pending';
      db.employers[user.uid].updatedAt = now;
    }
    saveDb();
    res.status(200).json({ ok: true, verification: rec });
  });

  app.post('/api/employer/jobs', requireAuth, requireActive, (req: Request, res: Response) => {
    const user = (req as Request & { authUser: StoredUser }).authUser;
    const db = ensureDbLoaded();
    const isAdmin = isUserAdmin(db, user);
    const emp = db.employers[user.uid];
    if (!isAdmin && (user.role !== 'employer' || emp?.approvalStatus !== 'approved')) {
      res.status(403).json({ error: 'Company verification must be approved before posting jobs.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const now = new Date().toISOString();
    const job = {
      ...body,
      id: makeId('job'),
      employerId: user.uid,
      approvalStatus: isAdmin ? 'approved' : 'pending',
      featured: false,
      isSample: false,
      createdAt: now,
      updatedAt: now,
    };
    db.jobs.unshift(job);
    saveDb();
    res.status(201).json({ ok: true, job });
  });

  app.put('/api/employer/jobs/:id', requireAuth, requireActive, (req: Request, res: Response) => {
    const user = (req as Request & { authUser: StoredUser }).authUser;
    const db = ensureDbLoaded();
    const idx = db.jobs.findIndex((j) => j.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Job not found.' });
      return;
    }
    if (db.jobs[idx].employerId !== user.uid && !isUserAdmin(db, user)) {
      res.status(403).json({ error: 'Permission denied.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    db.jobs[idx] = {
      ...db.jobs[idx],
      ...body,
      id: db.jobs[idx].id,
      employerId: db.jobs[idx].employerId,
      updatedAt: new Date().toISOString(),
    };
    saveDb();
    res.status(200).json({ ok: true, job: db.jobs[idx] });
  });

  app.patch('/api/employer/applications/:id', requireAuth, requireActive, (req: Request, res: Response) => {
    const user = (req as Request & { authUser: StoredUser }).authUser;
    const db = ensureDbLoaded();
    const appRec = db.applications.find((a) => a.id === req.params.id);
    if (!appRec) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }
    if (appRec.employerId !== user.uid && !isUserAdmin(db, user)) {
      res.status(403).json({ error: 'Permission denied.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    if (typeof body.status === 'string') appRec.status = body.status;
    if (typeof body.interviewDate === 'string') appRec.interviewDate = clamp(body.interviewDate, 80);
    if (typeof body.interviewNotes === 'string') appRec.interviewNotes = clamp(body.interviewNotes, 600);
    if (typeof body.employerNotes === 'string') appRec.employerNotes = clamp(body.employerNotes, 1000);
    appRec.updatedAt = new Date().toISOString();
    saveDb();
    res.status(200).json({ ok: true, application: appRec });
  });

  app.post('/api/employer/messages', requireAuth, requireActive, (req: Request, res: Response) => {
    const user = (req as Request & { authUser: StoredUser }).authUser;
    const db = ensureDbLoaded();
    const body = req.body as Record<string, unknown>;
    const now = new Date().toISOString();
    const msg = {
      id: makeId('msg'),
      senderId: user.uid,
      senderName: clamp(body.senderName || user.fullName, 120),
      senderEmail: user.email,
      senderPhone: clamp(body.senderPhone || user.phone, 30),
      senderRole: user.role,
      recipientId: clamp(body.recipientId || 'admin', 128),
      subject: clamp(body.subject, 180),
      body: clamp(body.body, 3000),
      read: false,
      status: 'open',
      createdAt: now,
      updatedAt: now,
    };
    db.messages.unshift(msg);
    saveDb();
    res.status(201).json({ ok: true, message: msg });
  });

  // --- ADMIN BOOTSTRAP & MANAGEMENT ---
  app.get('/api/admin/bootstrap-status', (_req: Request, res: Response) => {
    const db = ensureDbLoaded();
    res.status(200).json({
      hasAdmin: hasAnyAdmin(db),
      configuredViaEnv: Boolean(process.env.ADMIN_EMAIL?.trim() && process.env.ADMIN_PASSWORD?.trim()),
    });
  });

  app.post('/api/admin/setup-first-admin', (req: Request, res: Response) => {
    const db = ensureDbLoaded();
    if (hasAnyAdmin(db) || (process.env.ADMIN_EMAIL?.trim() && process.env.ADMIN_PASSWORD?.trim())) {
      res.status(409).json({ error: 'An administrator account has already been configured.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const fullName = clamp(body.fullName, 120);
    const email = normalizeEmail(body.email);
    const password = typeof body.password === 'string' ? body.password : '';
    if (fullName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const pwdIssue = validatePassword(password);
    if (pwdIssue) {
      res.status(400).json({ error: pwdIssue });
      return;
    }

    const now = new Date().toISOString();
    let user = findUserByEmail(db, email);
    if (user) {
      user.role = 'admin';
      user.accountStatus = 'active';
      user.paymentStatus = 'exempt';
      user.emailVerified = true;
      user.passwordHash = hashPassword(password);
      user.updatedAt = now;
    } else {
      const uid = makeId('adm');
      user = {
        uid,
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
      db.users[uid] = user;
    }

    db.admin_roles[user.uid] = {
      uid: user.uid,
      email: user.email,
      fullName: user.fullName,
      role: 'super_admin',
      active: true,
      grantedByUid: user.uid,
      grantedByEmail: user.email,
      grantedAt: now,
    };

    appendAuditLog(db, user, 'first_admin_created', 'admin_role', user.uid, `Initialized primary administrator ${user.email}`);
    createSession(db, req, res, user.uid);
    res.status(201).json(buildUserPayload(db, user));
  });

  app.get('/api/admin/overview', requireAdmin, (_req: Request, res: Response) => {
    const db = ensureDbLoaded();
    const users = Object.values(db.users)
      .map(sanitizeUser)
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    const adminRoles = Object.values(db.admin_roles).sort(
      (a, b) => Date.parse(b.grantedAt) - Date.parse(a.grantedAt)
    );
    res.status(200).json({
      users,
      payments: db.payments,
      applications: db.applications,
      adminRoles,
      auditLogs: db.admin_audit_logs,
    });
  });

  app.get('/api/admin/users/:uid', requireAdmin, (req: Request, res: Response) => {
    const db = ensureDbLoaded();
    const user = db.users[req.params.uid];
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.status(200).json({
      user: sanitizeUser(user),
      seekerProfile: db.job_seekers[user.uid] || null,
      employerProfile: db.employers[user.uid] || null,
      payments: db.payments.filter((p) => p.userId === user.uid),
      applications: db.applications.filter((a) => a.seekerId === user.uid),
    });
  });

  app.patch('/api/admin/users/:uid/status', requireAdmin, (req: Request, res: Response) => {
    const actor = (req as Request & { authUser: StoredUser }).authUser;
    const db = ensureDbLoaded();
    const target = db.users[req.params.uid];
    if (!target) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    const suspend = Boolean((req.body as Record<string, unknown>)?.suspend);
    const reason = suspend ? clamp((req.body as Record<string, unknown>)?.reason || 'Suspended by administrator.', 400) : '';
    if (suspend && target.uid === actor.uid) {
      res.status(400).json({ error: 'You cannot suspend your own administrator account.' });
      return;
    }
    const now = new Date().toISOString();
    target.accountStatus = suspend ? 'suspended' : 'active';
    target.suspendedReason = reason;
    target.updatedAt = now;

    if (suspend) {
      // Immediately terminate active sessions for suspended user
      for (const [k, s] of Object.entries(db.sessions)) {
        if (s.uid === target.uid) delete db.sessions[k];
      }
    }

    db.notifications.unshift({
      id: makeId('notif'),
      userId: target.uid,
      title: suspend ? 'Account Suspended' : 'Account Reactivated',
      body: suspend
        ? `Your account has been suspended. ${reason}`
        : 'Your account has been reactivated. You can access your dashboard again.',
      type: 'account',
      read: false,
      createdAt: now,
    });

    appendAuditLog(
      db,
      actor,
      suspend ? 'account_suspended' : 'account_reactivated',
      'user',
      target.uid,
      `${suspend ? 'Suspended' : 'Reactivated'} ${target.email}${reason ? ` — ${reason}` : ''}`
    );
    saveDb();
    res.status(200).json({ ok: true, user: sanitizeUser(target) });
  });

  app.post('/api/admin/users/:uid/reset-link', requireAdmin, (req: Request, res: Response) => {
    const actor = (req as Request & { authUser: StoredUser }).authUser;
    const db = ensureDbLoaded();
    const target = db.users[req.params.uid];
    if (!target) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    const rawToken = crypto.randomBytes(18).toString('hex');
    const tokenHash = sha256(rawToken);
    const now = Date.now();
    db.password_resets[tokenHash] = {
      tokenHash,
      uid: target.uid,
      expiresAt: new Date(now + RESET_TTL_MS).toISOString(),
      used: false,
      createdAt: new Date(now).toISOString(),
    };
    appendAuditLog(db, actor, 'password_reset_issued', 'user', target.uid, `Issued one-time reset code for ${target.email}`);
    saveDb();
    res.status(200).json({ ok: true, resetCode: rawToken, expiresInMinutes: 30 });
  });

  app.delete('/api/admin/users/:uid', requireAdmin, (req: Request, res: Response) => {
    const actor = (req as Request & { authUser: StoredUser }).authUser;
    const db = ensureDbLoaded();
    const target = db.users[req.params.uid];
    if (!target) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    if (target.uid === actor.uid) {
      res.status(400).json({ error: 'You cannot delete your own administrator account.' });
      return;
    }
    delete db.users[target.uid];
    delete db.job_seekers[target.uid];
    delete db.employers[target.uid];
    delete db.admin_roles[target.uid];
    for (const [k, s] of Object.entries(db.sessions)) {
      if (s.uid === target.uid) delete db.sessions[k];
    }
    appendAuditLog(db, actor, 'account_deleted', 'user', target.uid, `Deleted account ${target.fullName} (${target.email})`);
    saveDb();
    res.status(200).json({ ok: true });
  });

  app.post('/api/admin/payments/:id/review', requireAdmin, (req: Request, res: Response) => {
    const actor = (req as Request & { authUser: StoredUser }).authUser;
    const db = ensureDbLoaded();
    const payment = db.payments.find((p) => p.id === req.params.id);
    if (!payment) {
      res.status(404).json({ error: 'Payment record not found.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const decision = body.decision === 'confirmed' ? 'confirmed' : 'rejected';
    const note = clamp(body.adminNote, 600);
    const now = new Date().toISOString();

    payment.status = decision;
    payment.adminNote = note;
    payment.reviewedByUid = actor.uid;
    payment.reviewedByEmail = actor.email;
    payment.reviewedAt = now;
    payment.updatedAt = now;

    const targetUser = db.users[payment.userId as string];
    if (targetUser) {
      if (decision === 'confirmed') {
        targetUser.paymentStatus = 'paid';
      } else if (targetUser.paymentStatus !== 'paid' && targetUser.paymentStatus !== 'exempt') {
        targetUser.paymentStatus = 'unpaid';
      }
      targetUser.updatedAt = now;
    }

    db.notifications.unshift({
      id: makeId('notif'),
      userId: payment.userId,
      title: decision === 'confirmed' ? 'Payment Approved — Membership Active' : 'Payment Proof Rejected',
      body:
        decision === 'confirmed'
          ? `Your payment (${payment.reference}) has been approved. You can now apply for eligible jobs and scholarships.${note ? ` Note: ${note}` : ''}`
          : `Your payment (${payment.reference}) could not be verified.${note ? ` Reason: ${note}` : ' Please submit updated proof or contact support.'}`,
      type: 'payment',
      read: false,
      createdAt: now,
    });

    appendAuditLog(
      db,
      actor,
      decision === 'confirmed' ? 'payment_approved' : 'payment_rejected',
      'payment',
      String(payment.id),
      `${decision === 'confirmed' ? 'Approved' : 'Rejected'} ${payment.reference} for ${payment.userEmail}${note ? ` — ${note}` : ''}`
    );
    saveDb();
    res.status(200).json({ ok: true, payment });
  });

  app.post('/api/admin/roles', requireAdmin, (req: Request, res: Response) => {
    const actor = (req as Request & { authUser: StoredUser }).authUser;
    const db = ensureDbLoaded();
    const body = req.body as Record<string, unknown>;
    const identifier = clamp(body.identifier, 160);
    const roleLevel = body.role === 'super_admin' ? 'super_admin' : 'admin';

    const target =
      Object.values(db.users).find((u) => u.email.toLowerCase() === identifier.toLowerCase()) ||
      db.users[identifier];
    if (!target) {
      res.status(404).json({ error: 'No registered user found with that email or UID.' });
      return;
    }

    const now = new Date().toISOString();
    const roleRec: StoredAdminRole = {
      uid: target.uid,
      email: target.email,
      fullName: target.fullName,
      role: roleLevel,
      active: true,
      grantedByUid: actor.uid,
      grantedByEmail: actor.email,
      grantedAt: now,
    };
    db.admin_roles[target.uid] = roleRec;
    target.role = 'admin';
    target.paymentStatus = 'exempt';
    target.updatedAt = now;

    appendAuditLog(db, actor, 'admin_role_granted', 'admin_role', target.uid, `Granted ${roleLevel} access to ${target.email}`);
    saveDb();
    res.status(201).json({ ok: true, adminRole: roleRec });
  });

  app.patch('/api/admin/roles/:uid', requireAdmin, (req: Request, res: Response) => {
    const actor = (req as Request & { authUser: StoredUser }).authUser;
    const db = ensureDbLoaded();
    const roleRec = db.admin_roles[req.params.uid];
    if (!roleRec) {
      res.status(404).json({ error: 'Admin role record not found.' });
      return;
    }
    if (roleRec.uid === actor.uid && roleRec.active) {
      res.status(400).json({ error: 'You cannot revoke your own active administrator access.' });
      return;
    }
    roleRec.active = !roleRec.active;
    roleRec.grantedByUid = actor.uid;
    roleRec.grantedByEmail = actor.email;
    if (db.users[roleRec.uid]) {
      db.users[roleRec.uid].role = roleRec.active ? 'admin' : 'job_seeker';
      db.users[roleRec.uid].updatedAt = new Date().toISOString();
    }
    appendAuditLog(
      db,
      actor,
      roleRec.active ? 'admin_role_reactivated' : 'admin_role_revoked',
      'admin_role',
      roleRec.uid,
      `${roleRec.active ? 'Reactivated' : 'Revoked'} admin access for ${roleRec.email}`
    );
    saveDb();
    res.status(200).json({ ok: true, adminRole: roleRec });
  });
}
