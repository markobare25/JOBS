import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  getRedisConfig,
  normalizeEmail,
  parseHashEntries,
  redisCommand,
  USERS_HASH_KEY,
} from './auth.js';

export type Role = 'job_seeker' | 'employer' | 'hirer' | 'admin';
export type AccountStatus = 'active' | 'suspended' | 'pending_review';
export type PaymentStatus = 'unpaid' | 'pending' | 'paid' | 'exempt';

export interface StoredUser {
  uid: string;
  fullName: string;
  email: string;
  passwordHash: string;
  companyName?: string;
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
  sessions: Record<string, Record<string, unknown>>;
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
    email: normalizeEmail(u.email),
    companyName: u.companyName || undefined,
    country: u.country,
    callingCode: u.callingCode,
    phone: u.phone,
    phoneCode: u.phoneCode,
    phoneNumber: u.phoneNumber,
    role: u.role === 'hirer' ? 'employer' : u.role,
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
  if (process.env.VERCEL === '1' && !getRedisConfig()) {
    throw new PersistentStoreUnavailableError();
  }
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

function kvKeyAdminRole(uid: string): string {
  return `terralink:admin_role:${uid}`;
}
function kvKeySeeker(uid: string): string {
  return `terralink:seeker:${uid}`;
}
function kvKeyEmployer(uid: string): string {
  return `terralink:employer:${uid}`;
}

export function isPersistentKvConfigured(): boolean {
  return Boolean(getRedisConfig());
}

/**
 * Reads a user permanently stored in the Redis hash `terralink:users` (field = normalized email).
 */
export async function findUserByEmail(email: string): Promise<StoredUser | null> {
  assertPersistentStoreConfigured();
  const normalized = normalizeEmail(email);
  if (!normalized) return null;

  if (getRedisConfig()) {
    const raw = await redisCommand<string | null>(['HGET', USERS_HASH_KEY, normalized]);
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

/**
 * Atomically inserts a user into `terralink:users` via HSETNX if the normalized email does not exist yet.
 * Returns false if the email is already registered (caller should return HTTP 409).
 */
export async function claimUserRecordIfNew(
  user: StoredUser,
  options?: { employerProfile?: Record<string, unknown> }
): Promise<boolean> {
  assertPersistentStoreConfigured();
  const normalized = normalizeEmail(user.email);
  const normalizedUser: StoredUser = { ...user, email: normalized };

  if (getRedisConfig()) {
    const inserted = await redisCommand<number>([
      'HSETNX',
      USERS_HASH_KEY,
      normalized,
      JSON.stringify(normalizedUser),
    ]);
    if (inserted !== 1) {
      return false;
    }
    if (options?.employerProfile) {
      await redisCommand(['SET', kvKeyEmployer(normalizedUser.uid), JSON.stringify(options.employerProfile)]);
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

/**
 * Updates/saves a user record in `terralink:users` via HSET (field = normalized email).
 */
export async function saveUserRecord(
  user: StoredUser,
  options?: { employerProfile?: Record<string, unknown>; adminRole?: StoredAdminRole }
): Promise<void> {
  assertPersistentStoreConfigured();
  const normalized = normalizeEmail(user.email);
  const normalizedUser: StoredUser = { ...user, email: normalized };

  if (getRedisConfig()) {
    await redisCommand(['HSET', USERS_HASH_KEY, normalized, JSON.stringify(normalizedUser)]);
    if (options?.employerProfile) {
      await redisCommand(['SET', kvKeyEmployer(normalizedUser.uid), JSON.stringify(options.employerProfile)]);
    }
    if (options?.adminRole) {
      await redisCommand(['SET', kvKeyAdminRole(normalizedUser.uid), JSON.stringify(options.adminRole)]);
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

export async function getAdminRole(uid: string): Promise<StoredAdminRole | null> {
  if (getRedisConfig()) {
    const raw = await redisCommand<string | null>(['GET', kvKeyAdminRole(uid)]);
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

/**
 * Reads all permanently registered users from `HGETALL terralink:users`, stripping passwordHash from every record.
 */
export async function listAllUsersSanitized() {
  assertPersistentStoreConfigured();
  if (getRedisConfig()) {
    const raw = await redisCommand<unknown>(['HGETALL', USERS_HASH_KEY]);
    const entries = parseHashEntries(raw);
    const users: ReturnType<typeof sanitizeUser>[] = [];
    for (const [, value] of entries) {
      try {
        const parsed = JSON.parse(value) as StoredUser;
        if (parsed && parsed.email) {
          users.push(sanitizeUser(parsed));
        }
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

export async function buildUserPayload(user: StoredUser) {
  const adminRole = await getAdminRole(user.uid);
  const isAdmin = user.role === 'admin' || Boolean(adminRole?.active);
  const isEmployer = user.role === 'employer' || user.role === 'hirer';
  let seekerProfile: Record<string, unknown> | null = null;
  let employerProfile: Record<string, unknown> | null = null;

  if (getRedisConfig()) {
    if (user.role === 'job_seeker') {
      const raw = await redisCommand<string | null>(['GET', kvKeySeeker(user.uid)]);
      if (raw) {
        try {
          seekerProfile = JSON.parse(raw) as Record<string, unknown>;
        } catch {
          seekerProfile = null;
        }
      }
    } else if (isEmployer) {
      const raw = await redisCommand<string | null>(['GET', kvKeyEmployer(user.uid)]);
      if (raw) {
        try {
          employerProfile = JSON.parse(raw) as Record<string, unknown>;
        } catch {
          employerProfile = null;
        }
      }
      if (!employerProfile && user.companyName) {
        employerProfile = {
          uid: user.uid,
          companyName: user.companyName,
          country: user.country,
          contactName: user.fullName,
          contactEmail: user.email,
          contactPhone: `${user.phoneCode} ${user.phoneNumber}`.trim(),
          verified: false,
          approvalStatus: 'not_submitted',
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        };
      }
    }
  } else {
    const db = readFileDb();
    seekerProfile = user.role === 'job_seeker' ? db.job_seekers[user.uid] || null : null;
    employerProfile = isEmployer ? db.employers[user.uid] || null : null;
  }

  return {
    user: sanitizeUser(user),
    seekerProfile,
    employerProfile,
    isAdmin,
    adminRole,
  };
}
