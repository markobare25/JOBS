import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  DEFAULT_PLATFORM_SETTINGS,
  EmployerProfile,
  JobSeekerProfile,
  PlatformSettings,
  UserRecord,
  UserRole,
} from '../types';
import { auth, db, handleFirestoreError, OperationType, testConnection } from '../lib/firebase';
import { makeUniqueId } from '../lib/validation';
import { notifyTelegramApplicant } from '../lib/api';

interface RegisterPayload {
  fullName: string;
  country: string;
  callingCode: string;
  phone: string;
  email: string;
  password: string;
  role: 'job_seeker' | 'employer';
  companyName?: string;
  privacyConsent?: boolean;
}

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  userRecord: UserRecord | null;
  seekerProfile: JobSeekerProfile | null;
  employerProfile: EmployerProfile | null;
  platformSettings: PlatformSettings;
  authReady: boolean;
  isAdmin: boolean;
  emailVerified: boolean;
  registerWithEmail: (payload: RegisterPayload) => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  loginWithGoogle: (intendedRole: 'job_seeker' | 'employer') => Promise<void>;
  logout: () => Promise<void>;
  sendResetEmail: (email: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  refreshUserState: () => Promise<void>;
  refreshPlatformSettings: () => Promise<void>;
  setLocalSeekerProfile: (profile: JobSeekerProfile) => void;
  setLocalEmployerProfile: (profile: EmployerProfile) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [userRecord, setUserRecord] = useState<UserRecord | null>(null);
  const [seekerProfile, setSeekerProfile] = useState<JobSeekerProfile | null>(null);
  const [employerProfile, setEmployerProfile] = useState<EmployerProfile | null>(null);
  const [platformSettings, setPlatformSettings] = useState<PlatformSettings>(DEFAULT_PLATFORM_SETTINGS);
  const [authReady, setAuthReady] = useState(false);

  const loadPlatformSettings = useCallback(async () => {
    try {
      const snap = await getDoc(doc(db, 'platform_settings', 'global'));
      if (snap.exists()) {
        setPlatformSettings(snap.data() as PlatformSettings);
      }
    } catch {
      // Keep default copy if settings document has not been initialized yet
    }
  }, []);

  const loadUserDocuments = useCallback(async (fbUser: FirebaseUser) => {
    const userRef = doc(db, 'users', fbUser.uid);
    let record: UserRecord | null = null;
    try {
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        record = snap.data() as UserRecord;
        setUserRecord(record);
      } else {
        setUserRecord(null);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${fbUser.uid}`);
    }

    if (record?.role === 'job_seeker') {
      try {
        const spSnap = await getDoc(doc(db, 'job_seekers', fbUser.uid));
        setSeekerProfile(spSnap.exists() ? (spSnap.data() as JobSeekerProfile) : null);
      } catch {
        setSeekerProfile(null);
      }
      setEmployerProfile(null);
    } else if (record?.role === 'employer') {
      try {
        const epSnap = await getDoc(doc(db, 'employers', fbUser.uid));
        setEmployerProfile(epSnap.exists() ? (epSnap.data() as EmployerProfile) : null);
      } catch {
        setEmployerProfile(null);
      }
      setSeekerProfile(null);
    } else {
      setSeekerProfile(null);
      setEmployerProfile(null);
    }
  }, []);

  useEffect(() => {
    void setPersistence(auth, browserLocalPersistence).catch(() => {});
    void testConnection();
    void loadPlatformSettings();

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        try {
          await loadUserDocuments(fbUser);
        } catch (err) {
          console.error('Failed to load profile documents:', err);
        }
      } else {
        setUserRecord(null);
        setSeekerProfile(null);
        setEmployerProfile(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [loadPlatformSettings, loadUserDocuments]);

  const registerWithEmail = useCallback(async (payload: RegisterPayload) => {
    const cred = await createUserWithEmailAndPassword(auth, payload.email.trim(), payload.password);
    const fbUser = cred.user;
    await updateProfile(fbUser, { displayName: payload.fullName.trim() });

    const initialRole: UserRole =
      fbUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() && fbUser.emailVerified
        ? 'admin'
        : payload.role;

    const newUser: Omit<UserRecord, 'createdAt' | 'updatedAt'> & { createdAt: unknown; updatedAt: unknown } = {
      uid: fbUser.uid,
      fullName: payload.fullName.trim().slice(0, 120),
      email: (fbUser.email || payload.email).trim().toLowerCase().slice(0, 160),
      country: payload.country.trim().slice(0, 80),
      callingCode: payload.callingCode.trim().slice(0, 10),
      phone: payload.phone.trim().slice(0, 30),
      role: initialRole,
      accountStatus: 'active',
      profileCompleted: false,
      paymentStatus: 'unpaid',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'users', fbUser.uid), newUser);
      if (payload.role === 'employer' && payload.companyName?.trim()) {
        await setDoc(doc(db, 'employers', fbUser.uid), {
          uid: fbUser.uid,
          companyName: payload.companyName.trim().slice(0, 140),
          country: payload.country.trim().slice(0, 80),
          industry: 'General',
          contactName: payload.fullName.trim().slice(0, 120),
          contactEmail: (fbUser.email || payload.email).trim().toLowerCase().slice(0, 160),
          contactPhone: `${payload.callingCode} ${payload.phone}`.trim().slice(0, 30),
          verified: false,
          approvalStatus: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      const notifId = makeUniqueId('notif');
      await setDoc(doc(db, 'notifications', notifId), {
        id: notifId,
        userId: fbUser.uid,
        title: 'Welcome to Terralink Careers',
        body:
          payload.role === 'employer'
            ? 'Your employer account has been created. Verify your email and complete your company profile to submit jobs.'
            : 'Your account is ready. Please verify your email and complete your employment profile to unlock applications.',
        type: 'account',
        read: false,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${fbUser.uid}`);
    }

    try {
      await sendEmailVerification(fbUser);
    } catch {
      // Non-fatal if verification email is rate-limited
    }

    // Send Telegram notification to recruitment owner (non-blocking, duplicate-protected on server)
    if (payload.role === 'job_seeker' && payload.privacyConsent) {
      void notifyTelegramApplicant({
        eventType: 'registration',
        applicantId: fbUser.uid,
        fullName: payload.fullName.trim(),
        country: payload.country.trim(),
        phone: `${payload.callingCode} ${payload.phone}`.trim(),
        email: (fbUser.email || payload.email).trim().toLowerCase(),
        profileStatus: 'Pending',
        privacyConsent: true,
        dedupeKey: `registration:${fbUser.uid}`,
      });
    }

    await loadUserDocuments(fbUser);
  }, [loadUserDocuments]);

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    await loadUserDocuments(cred.user);
  }, [loadUserDocuments]);

  const loginWithGoogle = useCallback(
    async (intendedRole: 'job_seeker' | 'employer') => {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, provider);
      const fbUser = cred.user;

      const userRef = doc(db, 'users', fbUser.uid);
      const existingSnap = await getDoc(userRef);

      if (!existingSnap.exists()) {
        const isBootstrappedAdmin =
          fbUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() && fbUser.emailVerified;
        const role: UserRole = isBootstrappedAdmin ? 'admin' : intendedRole;

        try {
          await setDoc(userRef, {
            uid: fbUser.uid,
            fullName: (fbUser.displayName || fbUser.email?.split('@')[0] || 'Terralink User').slice(0, 120),
            email: (fbUser.email || '').toLowerCase().slice(0, 160),
            country: 'Kenya',
            callingCode: '+254',
            phone: '',
            role,
            accountStatus: 'active',
            profileCompleted: false,
            paymentStatus: isBootstrappedAdmin ? 'exempt' : 'unpaid',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          const notifId = makeUniqueId('notif');
          await setDoc(doc(db, 'notifications', notifId), {
            id: notifId,
            userId: fbUser.uid,
            title: isBootstrappedAdmin ? 'Administrator access active' : 'Welcome to Terralink Careers',
            body: isBootstrappedAdmin
              ? 'You are signed in as the platform administrator.'
              : 'Account created via Google Sign-In. Complete your profile to get started.',
            type: 'account',
            read: false,
            createdAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, `users/${fbUser.uid}`);
        }
      }

      await loadUserDocuments(fbUser);
    },
    [loadUserDocuments]
  );

  const logout = useCallback(async () => {
    await signOut(auth);
    setUserRecord(null);
    setSeekerProfile(null);
    setEmployerProfile(null);
  }, []);

  const sendResetEmail = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const resendVerification = useCallback(async () => {
    if (!auth.currentUser) return;
    await sendEmailVerification(auth.currentUser);
  }, []);

  const refreshUserState = useCallback(async () => {
    if (!auth.currentUser) return;
    await reload(auth.currentUser);
    await auth.currentUser.getIdToken(true);
    setFirebaseUser(auth.currentUser);
    await loadUserDocuments(auth.currentUser);
  }, [loadUserDocuments]);

  const isAdmin = Boolean(
    firebaseUser &&
      ((firebaseUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() && firebaseUser.emailVerified) ||
        userRecord?.role === 'admin')
  );

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        userRecord,
        seekerProfile,
        employerProfile,
        platformSettings,
        authReady,
        isAdmin,
        emailVerified: Boolean(firebaseUser?.emailVerified),
        registerWithEmail,
        loginWithEmail,
        loginWithGoogle,
        logout,
        sendResetEmail,
        resendVerification,
        refreshUserState,
        refreshPlatformSettings: loadPlatformSettings,
        setLocalSeekerProfile: setSeekerProfile,
        setLocalEmployerProfile: setEmployerProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
