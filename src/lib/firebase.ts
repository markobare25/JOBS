import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';

// Preserves the project's public browser Firebase configuration (no server-side SESSION_SECRET).
const firebaseConfig = {
  apiKey:
    (import.meta.env.VITE_FIREBASE_API_KEY as string | undefined) ||
    'AIzaSyBjBWiiiBR9Uv529ymggD4yiZu6-yWslYk',
  authDomain:
    (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined) ||
    'gen-lang-client-0487060223.firebaseapp.com',
  projectId:
    (import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined) ||
    'gen-lang-client-0487060223',
  storageBucket:
    (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined) ||
    'gen-lang-client-0487060223.firebasestorage.app',
  messagingSenderId:
    (import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined) ||
    '266371349260',
  appId:
    (import.meta.env.VITE_FIREBASE_APP_ID as string | undefined) ||
    '1:266371349260:android:e5613350fde76bc8266729',
};

export const FIREBASE_PROJECT_ID = firebaseConfig.projectId;

export const FIRESTORE_DATABASE_ID =
  (import.meta.env.VITE_FIRESTORE_DATABASE_ID as string | undefined) ||
  'ai-studio-android-jobs-bf65f6d6-5f78-415c-8da1-5a3a3fc93d9c';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db =
  FIRESTORE_DATABASE_ID && FIRESTORE_DATABASE_ID !== '(default)'
    ? getFirestore(app, FIRESTORE_DATABASE_ID)
    : getFirestore(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

let connectionTested = false;

export async function testConnection(): Promise<void> {
  if (connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

function mapFirebaseAuthError(err: unknown): Error {
  const code = (err as { code?: string })?.code || '';
  if (code === 'auth/operation-not-allowed') {
    return new Error(
      `Email/Password sign-in is not yet enabled in Firebase project "${FIREBASE_PROJECT_ID}". Enable it in Firebase Console → Authentication → Sign-in method → Email/Password.`
    );
  }
  if (code === 'auth/unauthorized-domain') {
    return new Error(
      'This domain is not yet authorized in Firebase Authentication. Add it under Authentication → Settings → Authorized domains in Firebase Console.'
    );
  }
  if (code === 'auth/email-already-in-use') {
    return new Error('An account with this email already exists. Please sign in instead.');
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return new Error('Incorrect email or password. Please check your details and try again.');
  }
  if (code === 'auth/weak-password') {
    return new Error('Password should be at least 6 characters long.');
  }
  if (code === 'auth/invalid-email') {
    return new Error('Please enter a valid email address.');
  }
  if (code === 'auth/too-many-requests') {
    return new Error('Too many attempts. Please wait a moment and try again.');
  }
  if (code === 'auth/popup-blocked') {
    return new Error('Sign-in popup was blocked by your browser. Please allow popups and try again.');
  }
  return err instanceof Error ? err : new Error('Authentication failed. Please try again.');
}

export async function signInWithEmail(email: string, password: string): Promise<void> {
  try {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  } catch (err) {
    throw mapFirebaseAuthError(err);
  }
}

export async function registerWithEmail(params: {
  fullName: string;
  email: string;
  password: string;
}): Promise<string> {
  try {
    const cred = await createUserWithEmailAndPassword(auth, params.email.trim(), params.password);
    const trimmedName = params.fullName.trim();
    if (trimmedName) {
      await updateProfile(cred.user, { displayName: trimmedName });
    }
    return cred.user.uid;
  } catch (err) {
    throw mapFirebaseAuthError(err);
  }
}

export async function signInWithGooglePopup(): Promise<void> {
  try {
    await signInWithPopup(auth, googleProvider);
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return;
    }
    throw mapFirebaseAuthError(err);
  }
}

export async function signOutFirebaseUser(): Promise<void> {
  await signOut(auth);
}
