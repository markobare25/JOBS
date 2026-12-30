import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { auth, ensureAuthPersistenceReady, FIREBASE_PROJECT_ID } from './firebase';
import { ensureUserAccount } from './firestoreRepository';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export interface RegisterPayload {
  fullName: string;
  country: string;
  callingCode: string;
  phone: string;
  email: string;
  password: string;
}

export interface AuthResult {
  user: User;
  uid: string;
  profileSyncWarning?: string;
}

// Tracks an in-flight registration so onAuthStateChanged does not race
// and create an incomplete users/{uid} document before profile fields are written.
let pendingRegistration: Promise<void> | null = null;

export function isRegistrationInProgress(): boolean {
  return pendingRegistration !== null;
}

export async function awaitPendingRegistration(): Promise<void> {
  if (pendingRegistration) {
    try {
      await pendingRegistration;
    } catch {
      // Errors are surfaced to the caller of registerUser.
    }
  }
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateEmail(email: string): string | null {
  const normalized = normalizeEmail(email);
  if (!normalized) return 'Please enter your email address.';
  if (normalized.length > 160 || !EMAIL_REGEX.test(normalized)) {
    return 'Please enter a valid email address (for example, name@example.com).';
  }
  return null;
}

export function validateFullName(fullName: string): string | null {
  const trimmed = fullName.trim();
  if (!trimmed) return 'Please enter your full name.';
  if (trimmed.length < 2) return 'Full name must be at least 2 characters.';
  if (trimmed.length > 120) return 'Full name must be 120 characters or fewer.';
  return null;
}

export function validatePhoneNumber(phone: string, callingCode: string): {
  error: string | null;
  formatted: string;
} {
  const digits = phone.replace(/\D/g, '').replace(/^0+/, '');
  if (!digits) {
    return { error: 'Please enter your phone number.', formatted: '' };
  }
  if (digits.length < 6 || digits.length > 14) {
    return { error: 'Please enter a valid phone number (6 to 14 digits).', formatted: '' };
  }
  const cleanCode = callingCode.trim().replace(/[^\d+]/g, '').slice(0, 12);
  return { error: null, formatted: `${cleanCode}${digits}`.slice(0, 30) };
}

export function validatePassword(password: string, isRegistration: boolean): string | null {
  if (!password) return 'Please enter your password.';
  if (password.trim().length === 0) return 'Password cannot be only spaces.';
  if (isRegistration && password.length < 6) {
    return 'Password must be at least 6 characters long.';
  }
  if (password.length > 128) {
    return 'Password must be 128 characters or fewer.';
  }
  return null;
}

export function mapFirebaseAuthError(err: unknown): Error {
  const code = (err as { code?: string })?.code || '';

  switch (code) {
    case 'auth/operation-not-allowed':
      return new Error(
        `Email/Password sign-in is not yet enabled in Firebase Console for project "${FIREBASE_PROJECT_ID}". Enable it under Authentication → Sign-in method → Email/Password.`
      );
    case 'auth/unauthorized-domain':
      return new Error(
        'This website domain is not yet authorized in Firebase Authentication. Add it under Authentication → Settings → Authorized domains in Firebase Console.'
      );
    case 'auth/email-already-in-use':
      return new Error(
        'An account with this email address is already registered. Please switch to Sign In or reset your password.'
      );
    case 'auth/user-not-found':
      return new Error(
        'No account was found with this email address. Please check the spelling or switch to Register.'
      );
    case 'auth/wrong-password':
      return new Error(
        'Incorrect password. Please try again or use "Forgot password?" to reset it.'
      );
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
      return new Error(
        'Incorrect email or password. Please verify your details and try again.'
      );
    case 'auth/weak-password':
      return new Error('Password is too weak. Please choose at least 6 characters.');
    case 'auth/invalid-email':
    case 'auth/missing-email':
      return new Error('Please enter a valid email address.');
    case 'auth/missing-password':
      return new Error('Please enter your password.');
    case 'auth/too-many-requests':
      return new Error(
        'Too many attempts from this device. Please wait a few minutes and try again.'
      );
    case 'auth/network-request-failed':
      return new Error(
        'Network error. Please check your internet connection and try again.'
      );
    case 'auth/user-disabled':
      return new Error(
        'This account has been disabled. Please contact support for assistance.'
      );
    case 'auth/user-token-expired':
    case 'auth/requires-recent-login':
      return new Error('Your session has expired. Please sign in again.');
    case 'auth/invalid-api-key':
      return new Error('Authentication service configuration error. Please contact support.');
    case 'auth/quota-exceeded':
      return new Error('The authentication service is temporarily busy. Please try again shortly.');
    case 'auth/internal-error':
      return new Error('A server error occurred while signing you in. Please try again.');
    case 'permission-denied':
      return new Error('Database permission denied while saving your account details.');
    case 'unavailable':
      return new Error('Database is temporarily unavailable. Please check your connection and retry.');
    default:
      if (err instanceof Error && err.message.trim()) {
        return err;
      }
      return new Error('Authentication failed. Please try again.');
  }
}

/**
 * Registers a new user directly in Firebase Authentication (passwords are securely
 * hashed server-side by Firebase — never stored in plain text or local storage)
 * and persists the complete user profile in Cloud Firestore.
 */
export async function registerUser(payload: RegisterPayload): Promise<AuthResult> {
  const nameError = validateFullName(payload.fullName);
  if (nameError) throw new Error(nameError);

  const country = payload.country.trim().slice(0, 80);
  if (!country) throw new Error('Please select your country.');

  const phoneCheck = validatePhoneNumber(payload.phone, payload.callingCode);
  if (phoneCheck.error) throw new Error(phoneCheck.error);

  const emailError = validateEmail(payload.email);
  if (emailError) throw new Error(emailError);

  const passwordError = validatePassword(payload.password, true);
  if (passwordError) throw new Error(passwordError);

  const normalizedEmail = normalizeEmail(payload.email);
  const trimmedName = payload.fullName.trim().slice(0, 120);
  const cleanCallingCode = payload.callingCode.trim().slice(0, 12);

  await ensureAuthPersistenceReady();

  let resolvePending!: () => void;
  pendingRegistration = new Promise<void>((resolve) => {
    resolvePending = resolve;
  });

  try {
    const credential = await createUserWithEmailAndPassword(
      auth,
      normalizedEmail,
      payload.password
    );

    const user = credential.user;

    // Update Auth displayName so header & greetings reflect the full name immediately.
    try {
      await updateProfile(user, { displayName: trimmedName });
    } catch {
      // Non-fatal: Firestore profile stores the authoritative fullName.
    }

    let profileSyncWarning: string | undefined;
    try {
      await ensureUserAccount(
        user.uid,
        trimmedName,
        normalizedEmail,
        'job_seeker',
        {
          country,
          callingCode: cleanCallingCode,
          phone: phoneCheck.formatted,
        },
        { throwOnError: true }
      );
    } catch (dbErr) {
      profileSyncWarning = mapFirebaseAuthError(dbErr).message;
    }

    return { user, uid: user.uid, profileSyncWarning };
  } catch (err) {
    throw mapFirebaseAuthError(err);
  } finally {
    resolvePending();
    pendingRegistration = null;
  }
}

/**
 * Authenticates an existing user directly against Firebase Authentication
 * (cross-device and persistent across browser restarts).
 */
export async function loginUser(email: string, password: string): Promise<AuthResult> {
  const emailError = validateEmail(email);
  if (emailError) throw new Error(emailError);

  const passwordError = validatePassword(password, false);
  if (passwordError) throw new Error(passwordError);

  const normalizedEmail = normalizeEmail(email);

  await ensureAuthPersistenceReady();

  try {
    const credential = await signInWithEmailAndPassword(auth, normalizedEmail, password);
    const user = credential.user;

    // Backfill a missing Firestore user record for legacy Auth-only accounts without
    // overwriting existing saved records.
    await ensureUserAccount(
      user.uid,
      user.displayName || normalizedEmail.split('@')[0] || 'Member',
      normalizedEmail
    );

    return { user, uid: user.uid };
  } catch (err) {
    throw mapFirebaseAuthError(err);
  }
}

/**
 * Invalidates the active Firebase Authentication session completely.
 */
export async function logoutUser(): Promise<void> {
  try {
    await signOut(auth);
  } catch (err) {
    throw mapFirebaseAuthError(err);
  }
}

/**
 * Sends a secure Firebase password-reset link to the registered email address.
 */
export async function requestPasswordReset(email: string): Promise<void> {
  const emailError = validateEmail(email);
  if (emailError) throw new Error(emailError);

  const normalizedEmail = normalizeEmail(email);

  try {
    await sendPasswordResetEmail(auth, normalizedEmail);
  } catch (err) {
    throw mapFirebaseAuthError(err);
  }
}

/**
 * Checks whether the current Firebase session token is still valid.
 * Returns true if valid, false if expired/revoked.
 */
export async function isSessionValid(user: User): Promise<boolean> {
  try {
    await user.getIdToken(false);
    return true;
  } catch (err) {
    const code = (err as { code?: string })?.code || '';
    if (
      code === 'auth/user-token-expired' ||
      code === 'auth/user-disabled' ||
      code === 'auth/invalid-user-token'
    ) {
      return false;
    }
    // Transient offline/network failures should not log the user out immediately.
    return true;
  }
}
