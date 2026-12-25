import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  hashPassword,
  isValidEmail,
  makeId,
  normalizeEmail,
  SESSION_TTL_MS,
  SESSION_TTL_SECONDS,
  sha256,
  verifyPassword,
} from './http.js';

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

export interface AuthDatabaseSchema {
  users: Record<string, StoredUser>;
  job_seekers: Record<string, Record<string, unknown>>;
  employers: Record<string, Record<string, unknown>>;
  admin_roles: Record<string, StoredAdminRole>;
  sessions: Record<string, StoredSession>;
}

const EMPTY_DB: AuthDatabaseSchema = {
  users: {},
  job_seekers: {},
  employers: {},
  admin_roles: {},
  sessions: {},
};

export function sanitizeUser(u: StoredUser) {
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

function getKvConfig(): { url: string; token: string } | null {
  const url = (
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL ||
    ''
  ).trim().replace(/\/+$/, '');
  const token = (
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    ''
  ).trim();
  if (!url || !token) return null;
  return { url, token };
}

export class PersistentStoreUnavailableError extends Error {
  statusCode = 503;
  constructor() {
    super(
      'Persistent user database is not configured on this Vercel deployment. Add KV_REST_API_URL and KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN) in Vercel Environment Variables and redeploy.'
    );
    this.name = 'PersistentStoreUnavailableError';
  }
}

export function assertPersistentStoreConfigured(): void {
  if (process.env.VERCEL === '1' && !getKvConfig()) {
    throw new PersistentStoreUnavailableError();
  }
}

async function kvCommand<T = unknown>(args: (string | number)[]): Promise<T> {
  const cfg = getKvConfig();
  if (!cfg) {
    throw new Error('KV store not configured');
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

const DB_FILE =
  process.env.VERCEL === '1'
    ? path.join('/tmp', 'terralink-db.json')
    : path.resolve(process.cwd(), 'data', 'terralink-db.json');

let memoryFallback: AuthDatabaseSchema | null = null;

function readFileDb(): AuthDatabaseSchema {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<AuthDatabaseSchema>;
      return {
        users: parsed.users && typeof parsed.users === 'object' ? parsed.users : {},
        job_seekers:
          parsed.job_seekers && typeof parsed.job_seekers === 'object' ? parsed.job_seekers : {},
        employers:
          parsed.employers && typeof parsed.employers === 'object' ? parsed.employers : {},
        admin_roles:
          parsed.admin_roles && typeof parsed.admin_roles === 'object' ? parsed.admin_roles : {},
        sessions: parsed.sessions && typeof parsed.sessions === 'object' ? parsed.sessions : {},
      };
    }
  } catch {
    // Fall back to in-memory cache
  }
  if (!memoryFallback) {
    memoryFallback = structuredClone(EMPTY_DB);
  }
  return memoryFallback;
}

function writeFileDb(next: AuthDatabaseSchema): void {
  memoryFallback = next;
  try {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const existing = fs.existsSync(DB_FILE)
      ? (JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) as Record<string, unknown>)
      : {};
    const merged = {
      ...existing,
      users: next.users,
      job_seekers: next.job_seekers,
      employers: next.employers,
      admin_roles: next.admin_roles,
      sessions: next.sessions,
    };
    const tmpFile = `${DB_FILE}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(merged, null, 2), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tmpFile, DB_FILE);
  } catch {
    // Ignore read-only filesystem errors in constrained environments
  }
}

function kvKeyUser(uid: string): string {
  return `terralink:user:${uid}`;
}
function kvKeyEmail(email: string): string {
  return `terralink:user_email:${email.toLowerCase()}`;
}
function kvKeySession(tokenHash: string): string {
  return `terralink:session:${tokenHash}`;
}
function kvKeyAdminRole(uid: string): string {
  return `terralink:admin_role:${uid}`;
}
function kvKeySeeker(uid: string): string {
  return `terralink:seeker:${uid}`;
}
function kvKeyEmployer(uid: string): string {
  return `terralink:employer:${uid}`;
}
const KV_USERS_SET = 'terralink:users:ids';

export function isPersistentKvConfigured(): boolean {
  return Boolean(getKvConfig());
}

export async function findUserByEmail(email: string): Promise<StoredUser | null> {
  assertPersistentStoreConfigured();
  const normalized = normalizeEmail(email);
  if (!normalized) return null;

  if (getKvConfig()) {
    const uid = await kvCommand<string | null>(['GET', kvKeyEmail(normalized)]);
    if (!uid) return null;
    const raw = await kvCommand<string | null>(['GET', kvKeyUser(uid)]);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as StoredUser;
    } catch {
      return null;
    }
  }

  const db = readFileDb();
  const match = Object.values(db.users).find((u) => normalizeEmail(u.email) === normalized);
  return match || null;
}

export async function findUserById(uid: string): Promise<StoredUser | null> {
  if (!uid) return null;

  if (getKvConfig()) {
    const raw = await kvCommand<string | null>(['GET', kvKeyUser(uid)]);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as StoredUser;
    } catch {
      return null;
    }
  }

  const db = readFileDb();
  return db.users[uid] || null;
}

export async function claimUserRecordIfNew(
  user: StoredUser,
  options?: { employerProfile?: Record<string, unknown> }
): Promise<boolean> {
  assertPersistentStoreConfigured();
  const normalized = normalizeEmail(user.email);
  const normalizedUser: StoredUser = { ...user, email: normalized };
  if (getKvConfig()) {
    const claimed = await kvCommand<string | null>([
      'SET',
      kvKeyEmail(normalized),
      normalizedUser.uid,
      'NX',
    ]);
    if (claimed !== 'OK') {
      return false;
    }
    await kvCommand(['SET', kvKeyUser(normalizedUser.uid), JSON.stringify(normalizedUser)]);
    await kvCommand(['SADD', KV_USERS_SET, normalizedUser.uid]);
    if (options?.employerProfile) {
      await kvCommand(['SET', kvKeyEmployer(normalizedUser.uid), JSON.stringify(options.employerProfile)]);
    }
    return true;
  }

  const db = readFileDb();
  const existing = Object.values(db.users).find((u) => normalizeEmail(u.email) === normalized);
  if (existing) {
    return false;
  }
  db.users[normalizedUser.uid] = normalizedUser;
  if (options?.employerProfile) {
    db.employers[normalizedUser.uid] = options.employerProfile;
  }
  writeFileDb(db);
  return true;
}

export async function saveUserRecord(
  user: StoredUser,
  options?: { employerProfile?: Record<string, unknown>; adminRole?: StoredAdminRole }
): Promise<void> {
  assertPersistentStoreConfigured();
  const normalized = normalizeEmail(user.email);
  const normalizedUser: StoredUser = { ...user, email: normalized };
  if (getKvConfig()) {
    await kvCommand(['SET', kvKeyUser(normalizedUser.uid), JSON.stringify(normalizedUser)]);
    await kvCommand(['SET', kvKeyEmail(normalized), normalizedUser.uid]);
    await kvCommand(['SADD', KV_USERS_SET, normalizedUser.uid]);
    if (options?.employerProfile) {
      await kvCommand(['SET', kvKeyEmployer(normalizedUser.uid), JSON.stringify(options.employerProfile)]);
    }
    if (options?.adminRole) {
      await kvCommand(['SET', kvKeyAdminRole(normalizedUser.uid), JSON.stringify(options.adminRole)]);
    }
    return;
  }

  const db = readFileDb();
  db.users[normalizedUser.uid] = normalizedUser;
  if (options?.employerProfile) {
    db.employers[normalizedUser.uid] = options.employerProfile;
  }
  if (options?.adminRole) {
    db.admin_roles[normalizedUser.uid] = options.adminRole;
  }
  writeFileDb(db);
}

export async function ensureEnvAdminSeeded(): Promise<void> {
  const envEmail = normalizeEmail(process.env.ADMIN_EMAIL);
  const envPassword = typeof process.env.ADMIN_PASSWORD === 'string' ? process.env.ADMIN_PASSWORD : '';
  if (!envEmail || !isValidEmail(envEmail) || envPassword.length < 8) return;

  const existing = await findUserByEmail(envEmail);
  const now = new Date().toISOString();
  if (existing && existing.role === 'admin' && existing.accountStatus === 'active') {
    const existingRole = await getAdminRole(existing.uid);
    if (existingRole?.active && verifyPassword(envPassword, existing.passwordHash)) {
      return;
    }
  }

  const uid = existing ? existing.uid : makeId('adm');
  const user: StoredUser = existing
    ? {
        ...existing,
        role: 'admin',
        accountStatus: 'active',
        paymentStatus: 'exempt',
        emailVerified: true,
        passwordHash: hashPassword(envPassword),
        updatedAt: now,
      }
    : {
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

  const adminRole: StoredAdminRole = {
    uid: user.uid,
    email: user.email,
    fullName: user.fullName,
    role: 'super_admin',
    active: true,
    grantedByUid: 'system',
    grantedByEmail: 'env',
    grantedAt: now,
  };

  await saveUserRecord(user, { adminRole });
}

export async function getAdminRole(uid: string): Promise<StoredAdminRole | null> {
  if (getKvConfig()) {
    const raw = await kvCommand<string | null>(['GET', kvKeyAdminRole(uid)]);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as StoredAdminRole;
      return parsed.active ? parsed : null;
    } catch {
      return null;
    }
  }
  const db = readFileDb();
  const role = db.admin_roles[uid];
  return role && role.active ? role : null;
}

export async function isUserAdmin(user: StoredUser): Promise<boolean> {
  if (user.role === 'admin') return true;
  const role = await getAdminRole(user.uid);
  return Boolean(role && role.active);
}

export async function listAllUsersSanitized() {
  assertPersistentStoreConfigured();
  if (getKvConfig()) {
    const ids = await kvCommand<string[]>(['SMEMBERS', KV_USERS_SET]);
    if (!Array.isArray(ids) || ids.length === 0) return [];
    const keys = ids.map((id) => kvKeyUser(id));
    const raws = await kvCommand<(string | null)[]>(['MGET', ...keys]);
    const users: ReturnType<typeof sanitizeUser>[] = [];
    for (const raw of raws || []) {
      if (!raw) continue;
      try {
        users.push(sanitizeUser(JSON.parse(raw) as StoredUser));
      } catch {
        // Skip malformed entry
      }
    }
    return users.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  }

  const db = readFileDb();
  return Object.values(db.users)
    .map(sanitizeUser)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export async function createSessionRecord(uid: string, userAgent?: string): Promise<string> {
  const now = Date.now();
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = sha256(rawToken);
  const session: StoredSession = {
    tokenHash,
    uid,
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + SESSION_TTL_MS).toISOString(),
    userAgent: userAgent ? userAgent.trim().slice(0, 160) : undefined,
  };

  if (getKvConfig()) {
    await kvCommand(['SET', kvKeySession(tokenHash), JSON.stringify(session), 'EX', SESSION_TTL_SECONDS]);
    return rawToken;
  }

  const db = readFileDb();
  for (const [key, sess] of Object.entries(db.sessions)) {
    if (Date.parse(sess.expiresAt) < now) {
      delete db.sessions[key];
    }
  }
  db.sessions[tokenHash] = session;
  writeFileDb(db);
  return rawToken;
}

export async function deleteSessionByToken(rawToken: string | null): Promise<void> {
  if (!rawToken) return;
  const tokenHash = sha256(rawToken);

  if (getKvConfig()) {
    await kvCommand(['DEL', kvKeySession(tokenHash)]);
    return;
  }

  const db = readFileDb();
  if (db.sessions[tokenHash]) {
    delete db.sessions[tokenHash];
    writeFileDb(db);
  }
}

export async function getAuthenticatedUserFromToken(
  rawToken: string | null
): Promise<{ user: StoredUser; sessionHash: string } | null> {
  if (!rawToken || rawToken.length < 32) return null;
  const tokenHash = sha256(rawToken);

  if (getKvConfig()) {
    const rawSess = await kvCommand<string | null>(['GET', kvKeySession(tokenHash)]);
    if (!rawSess) return null;
    let session: StoredSession;
    try {
      session = JSON.parse(rawSess) as StoredSession;
    } catch {
      return null;
    }
    if (Date.parse(session.expiresAt) < Date.now()) {
      await kvCommand(['DEL', kvKeySession(tokenHash)]);
      return null;
    }
    const user = await findUserById(session.uid);
    if (!user) {
      await kvCommand(['DEL', kvKeySession(tokenHash)]);
      return null;
    }
    return { user, sessionHash: tokenHash };
  }

  const db = readFileDb();
  const session = db.sessions[tokenHash];
  if (!session) return null;
  if (Date.parse(session.expiresAt) < Date.now()) {
    delete db.sessions[tokenHash];
    writeFileDb(db);
    return null;
  }
  const user = db.users[session.uid];
  if (!user) {
    delete db.sessions[tokenHash];
    writeFileDb(db);
    return null;
  }
  return { user, sessionHash: tokenHash };
}

export async function buildUserPayload(user: StoredUser) {
  const adminRole = await getAdminRole(user.uid);
  const isAdmin = user.role === 'admin' || Boolean(adminRole?.active);
  let seekerProfile: Record<string, unknown> | null = null;
  let employerProfile: Record<string, unknown> | null = null;

  if (getKvConfig()) {
    if (user.role === 'job_seeker') {
      const raw = await kvCommand<string | null>(['GET', kvKeySeeker(user.uid)]);
      if (raw) {
        try {
          seekerProfile = JSON.parse(raw) as Record<string, unknown>;
        } catch {
          seekerProfile = null;
        }
      }
    } else if (user.role === 'employer') {
      const raw = await kvCommand<string | null>(['GET', kvKeyEmployer(user.uid)]);
      if (raw) {
        try {
          employerProfile = JSON.parse(raw) as Record<string, unknown>;
        } catch {
          employerProfile = null;
        }
      }
    }
  } else {
    const db = readFileDb();
    seekerProfile = user.role === 'job_seeker' ? db.job_seekers[user.uid] || null : null;
    employerProfile = user.role === 'employer' ? db.employers[user.uid] || null : null;
  }

  return {
    user: sanitizeUser(user),
    seekerProfile,
    employerProfile,
    isAdmin,
    adminRole,
  };
}
