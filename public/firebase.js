// Client-side Firebase Authentication & Firestore helper for TimeStamp Careers.
// Uses the project's public browser Firebase configuration directly — no server-side
// environment variables are required for sign-in or registration.

import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  getDocs,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBjBWiiiBR9Uv529ymggD4yiZu6-yWslYk',
  authDomain: 'gen-lang-client-0487060223.firebaseapp.com',
  projectId: 'gen-lang-client-0487060223',
  storageBucket: 'gen-lang-client-0487060223.firebasestorage.app',
  messagingSenderId: '266371349260',
  appId: '1:266371349260:android:e5613350fde76bc8266729',
};

export const FIRESTORE_DATABASE_ID = 'ai-studio-android-jobs-bf65f6d6-5f78-415c-8da1-5a3a3fc93d9c';

export const ADMIN_EMAILS = [
  'travousmaina@gmail.com',
  'lebronderick58@gmail.com',
  'willymorison28@gmail.com',
];

const app = getApps().length ? getApp() : initializeApp(FIREBASE_CONFIG);
export const auth = getAuth(app);
export const db = FIRESTORE_DATABASE_ID && FIRESTORE_DATABASE_ID !== '(default)'
  ? getFirestore(app, FIRESTORE_DATABASE_ID)
  : getFirestore(app);

export function getActiveFirebaseInfo() {
  return {
    projectId: app.options.projectId || FIREBASE_CONFIG.projectId,
    authDomain: app.options.authDomain || FIREBASE_CONFIG.authDomain,
    appId: app.options.appId || FIREBASE_CONFIG.appId,
    databaseId: FIRESTORE_DATABASE_ID,
  };
}

export function logFirebaseError(operation, err) {
  const info = getActiveFirebaseInfo();
  console.error(`[Firebase] ${operation} failed`, {
    code: err?.code || null,
    message: err?.message || String(err || ''),
    projectId: info.projectId,
    authDomain: info.authDomain,
    appId: info.appId,
    databaseId: info.databaseId,
    error: err,
  });
}

export function isAdminEmail(email) {
  const normalized = String(email || '').trim().toLowerCase();
  return ADMIN_EMAILS.includes(normalized);
}

function clampString(val, maxLen) {
  return String(val || '').trim().slice(0, maxLen);
}

function deriveDisplayName(email, fallback = 'Member') {
  const clean = String(email || '').trim();
  if (!clean || !clean.includes('@')) return fallback;
  const local = clean.split('@')[0].replace(/[._-]+/g, ' ').trim();
  if (!local) return fallback;
  return local.replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 120);
}

function buildAppUserFromSources(fbUser, docData = null, extras = {}) {
  const email = String(docData?.email || fbUser?.email || extras.email || '').trim().toLowerCase();
  const uid = String(docData?.uid || fbUser?.uid || '').trim();
  const rawName = clampString(docData?.fullName || extras.fullName || fbUser?.displayName || '', 120);
  const fullName = rawName || deriveDisplayName(email, 'Member');
  const firstName = fullName.split(/\s+/)[0] || 'there';
  const country = clampString(docData?.country || extras.country || 'Kenya', 80) || 'Kenya';
  const callingCode = clampString(docData?.callingCode || docData?.dialCode || extras.dialCode || '+254', 12) || '+254';
  const phone = clampString(docData?.phone ?? extras.phone ?? '', 30);
  const rawRole = String(docData?.role || extras.role || 'job_seeker').trim().toLowerCase();
  const role = rawRole === 'employer' || rawRole === 'hirer' ? 'hirer' : 'job_seeker';
  const rawStatus = String(docData?.paymentStatus || 'unpaid').trim().toLowerCase();
  const paymentStatus = ['unpaid', 'pending', 'paid', 'exempt'].includes(rawStatus) ? rawStatus : 'unpaid';
  const paymentApproved = paymentStatus === 'paid' || paymentStatus === 'exempt';

  return {
    id: uid || email,
    uid,
    email,
    emailVerified: Boolean(fbUser?.emailVerified),
    fullName,
    firstName,
    country,
    callingCode,
    dialCode: callingCode,
    phone,
    role,
    firestoreRole: role === 'hirer' ? 'employer' : 'job_seeker',
    paymentStatus,
    paymentApproved,
    profileCompleted: Boolean(docData?.profileCompleted),
  };
}

export function formatFirebaseAuthError(err, fallback = 'Authentication failed.') {
  const code = String(err?.code || '').trim();
  const message = typeof err?.message === 'string' ? err.message.trim() : '';
  if (code && message) {
    return message.includes(code) ? message : `${code}: ${message}`;
  }
  if (code) return code;
  if (message) return message;
  return fallback;
}

export function observeAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function loadOrCreateUserDoc(fbUser, extras = {}) {
  if (!fbUser || !fbUser.uid) return null;
  const uid = fbUser.uid;
  const userRef = doc(db, 'users', uid);

  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return buildAppUserFromSources(fbUser, snap.data(), extras);
    }

    // Create initial user profile matching firestore.rules schema exactly
    const fullName = clampString(
      extras.fullName || fbUser.displayName || deriveDisplayName(fbUser.email, 'Member'),
      120
    ) || 'Member';
    const email = clampString(String(fbUser.email || extras.email || '').toLowerCase(), 160);
    const country = clampString(extras.country || 'Kenya', 80) || 'Kenya';
    const callingCode = clampString(extras.dialCode || extras.callingCode || '+254', 12) || '+254';
    const phone = clampString(extras.phone || '', 30);
    const firestoreRole = extras.role === 'hirer' || extras.role === 'employer' ? 'employer' : 'job_seeker';
    const paymentStatus = firestoreRole === 'employer' ? 'exempt' : 'unpaid';

    const newDoc = {
      uid,
      fullName,
      email,
      country,
      callingCode,
      phone,
      role: firestoreRole,
      paymentStatus,
      profileCompleted: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(userRef, newDoc);
    return buildAppUserFromSources(fbUser, newDoc, extras);
  } catch (err) {
    logFirebaseError('loadOrCreateUserDoc', err);
    // Do not block sign-in if Firestore profile sync encounters a transient error;
    // keep paymentStatus strictly 'unpaid' unless verified from Firestore.
    return buildAppUserFromSources(fbUser, null, extras);
  }
}

export async function fetchUserProfileDoc(fbUser) {
  if (!fbUser || !fbUser.uid) return null;
  const userRef = doc(db, 'users', fbUser.uid);
  const snap = await getDoc(userRef);
  if (snap.exists()) {
    return buildAppUserFromSources(fbUser, snap.data());
  }
  return loadOrCreateUserDoc(fbUser);
}

export async function firebaseSignIn(email, password) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  try {
    const credential = await signInWithEmailAndPassword(auth, cleanEmail, String(password || ''));
    const user = await loadOrCreateUserDoc(credential.user);
    return user;
  } catch (err) {
    logFirebaseError('signInWithEmailAndPassword', err);
    throw err;
  }
}

export async function firebaseRegister({ fullName, country, dialCode, phone, email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = clampString(fullName, 120);
  let credential;
  try {
    credential = await createUserWithEmailAndPassword(auth, cleanEmail, String(password || ''));
  } catch (err) {
    logFirebaseError('createUserWithEmailAndPassword', err);
    throw err;
  }

  if (cleanName) {
    try {
      await updateProfile(credential.user, { displayName: cleanName });
    } catch (err) {
      logFirebaseError('updateProfile', err);
    }
  }

  const user = await loadOrCreateUserDoc(credential.user, {
    fullName: cleanName,
    country,
    dialCode,
    phone,
    email: cleanEmail,
    role: 'job_seeker',
  });
  return user;
}

export async function firebaseSignOut() {
  await signOut(auth);
}

export async function updateUserProfileDoc(uid, patch = {}) {
  const cleanUid = String(uid || '').trim();
  if (!cleanUid) return;
  const userRef = doc(db, 'users', cleanUid);
  const payload = { updatedAt: serverTimestamp() };
  if (patch.fullName !== undefined) {
    const val = clampString(patch.fullName, 120);
    if (val) payload.fullName = val;
  }
  if (patch.country !== undefined) payload.country = clampString(patch.country, 80);
  if (patch.callingCode !== undefined || patch.dialCode !== undefined) {
    payload.callingCode = clampString(patch.callingCode ?? patch.dialCode, 12);
  }
  if (patch.phone !== undefined) payload.phone = clampString(patch.phone, 30);
  if (typeof patch.profileCompleted === 'boolean') {
    payload.profileCompleted = patch.profileCompleted;
  }
  await updateDoc(userRef, payload);
}

export async function listAllUsersForAdmin() {
  try {
    const usersRef = collection(db, 'users');
    const snapshot = await getDocs(usersRef);
    const users = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data() || {};
      const callingCode = clampString(data.callingCode || '+254', 12) || '+254';
      const paymentStatus = String(data.paymentStatus || 'unpaid').trim().toLowerCase();
      users.push({
        id: docSnap.id,
        uid: data.uid || docSnap.id,
        fullName: data.fullName || '',
        email: data.email || '',
        country: data.country || 'Kenya',
        callingCode,
        dialCode: callingCode,
        phone: data.phone || '',
        role: data.role === 'employer' ? 'hirer' : 'job_seeker',
        paymentStatus,
        paymentApproved: paymentStatus === 'paid' || paymentStatus === 'exempt',
        profileCompleted: Boolean(data.profileCompleted),
      });
    });
    users.sort((a, b) => String(a.fullName || a.email).localeCompare(String(b.fullName || b.email)));
    return users;
  } catch (err) {
    logFirebaseError('listAllUsersForAdmin', err);
    throw err;
  }
}

export async function setUserPaymentStatus(uid, approved) {
  const cleanUid = String(uid || '').trim();
  if (!cleanUid) throw new Error('Missing user ID.');
  const userRef = doc(db, 'users', cleanUid);
  const nextStatus = approved ? 'paid' : 'unpaid';
  try {
    await updateDoc(userRef, {
      paymentStatus: nextStatus,
      updatedAt: serverTimestamp(),
    });
    return nextStatus;
  } catch (err) {
    logFirebaseError('setUserPaymentStatus', err);
    throw err;
  }
}
