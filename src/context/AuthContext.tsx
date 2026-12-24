import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  DEFAULT_PLATFORM_SETTINGS,
  DEMO_USERS,
  DemoRole,
  DemoUserProfile,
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
  demoUser: DemoUserProfile | null;
  isDemoMode: boolean;
  userRecord: UserRecord | null;
  seekerProfile: JobSeekerProfile | null;
  employerProfile: EmployerProfile | null;
  platformSettings: PlatformSettings;
  authReady: boolean;
  profileError: string | null;
  isAdmin: boolean;
  emailVerified: boolean;
  registerWithEmail: (payload: RegisterPayload) => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  loginAsDemo: (role: DemoRole) => void;
  updateDemoUserRecord: (patch: Partial<UserRecord>) => void;
  logout: () => Promise<void>;
  sendResetEmail: (email: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  refreshUserState: () => Promise<void>;
  refreshPlatformSettings: () => Promise<void>;
  setLocalSeekerProfile: (profile: JobSeekerProfile) => void;
  setLocalEmployerProfile: (profile: EmployerProfile) => void;
}

const DEMO_STORAGE_KEY = 'terralink_demo_user';

function readStoredDemoUser(): DemoUserProfile | null {
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DemoUserProfile>;
    if (parsed.role === 'job_seeker' && parsed.id === DEMO_USERS.job_seeker.id) {
      return DEMO_USERS.job_seeker;
    }
    if (parsed.role === 'hirer' && parsed.id === DEMO_USERS.hirer.id) {
      return DEMO_USERS.hirer;
    }
    return null;
  } catch {
    return null;
  }
}

function buildDemoUserRecord(demo: DemoUserProfile): UserRecord {
  return {
    uid: demo.id,
    fullName: demo.fullName,
    email: demo.email,
    country: demo.country,
    callingCode: demo.phoneCode,
    phone: demo.phoneNumber,
    phoneCode: demo.phoneCode,
    phoneNumber: demo.phoneNumber,
    role: demo.role === 'hirer' ? 'employer' : 'job_seeker',
    accountStatus: 'active',
    profileCompleted: false,
    paymentStatus: 'unpaid',
  };
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const initialDemo = readStoredDemoUser();
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [demoUser, setDemoUser] = useState<DemoUserProfile | null>(initialDemo);
  const [userRecord, setUserRecord] = useState<UserRecord | null>(
    initialDemo ? buildDemoUserRecord(initialDemo) : null
  );
  const [seekerProfile, setSeekerProfile] = useState<JobSeekerProfile | null>(null);
  const [employerProfile, setEmployerProfile] = useState<EmployerProfile | null>(null);
  const [platformSettings, setPlatformSettings] = useState<PlatformSettings>(DEFAULT_PLATFORM_SETTINGS);
  const [authReady, setAuthReady] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const persistencePromiseRef = useRef<Promise<void> | null>(null);
  const registeringUidRef = useRef<string | null>(null);

  const ensurePersistence = useCallback(() => {
    if (!persistencePromiseRef.current) {
      persistencePromiseRef.current = setPersistence(auth, browserLocalPersistence).catch(() => {});
    }
    return persistencePromiseRef.current;
  }, []);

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

  const loadUserDocuments = useCallback(async (fbUser: FirebaseUser): Promise<UserRecord | null> => {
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

    return record;
  }, []);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    void testConnection();
    void loadPlatformSettings();

    void ensurePersistence().then(() => {
      if (!active) return;
      unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
        if (!active) return;
        setProfileError(null);
        setFirebaseUser(fbUser);

        if (fbUser) {
          // While a brand-new registration is writing users/{uid}, let registerWithEmail
          // finish its Firestore write before reading so there is no race condition.
          if (registeringUidRef.current === fbUser.uid) {
            setAuthReady(true);
            return;
          }
          try {
            const record = await loadUserDocuments(fbUser);
            if (!active) return;
            if (!record) {
              // Recover gracefully if an Auth user exists without a Firestore users/{uid} doc
              // (for instance if an earlier registration was interrupted). Never overwrites existing docs.
              const fallbackName = (fbUser.displayName || fbUser.email?.split('@')[0] || 'Job Seeker')
                .trim()
                .slice(0, 120);
              const safeName = fallbackName.length >= 2 ? fallbackName : 'Job Seeker';
              await setDoc(doc(db, 'users', fbUser.uid), {
                uid: fbUser.uid,
                fullName: safeName,
                email: (fbUser.email || '').trim().toLowerCase().slice(0, 160),
                country: 'Kenya',
                callingCode: '+254',
                phone: '',
                phoneCode: '+254',
                phoneNumber: '',
                role: 'job_seeker',
                accountStatus: 'active',
                profileCompleted: false,
                paymentStatus: 'unpaid',
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
              if (active) {
                await loadUserDocuments(fbUser);
              }
            }
          } catch (err) {
            console.error('Failed to load profile documents:', err);
            if (active) {
              setProfileError(
                'We could not load your profile from the database. Please check your connection and try again.'
              );
            }
          }
        } else {
          if (!readStoredDemoUser()) {
            setUserRecord(null);
            setSeekerProfile(null);
            setEmployerProfile(null);
          }
        }
        if (active) setAuthReady(true);
      });
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [ensurePersistence, loadPlatformSettings, loadUserDocuments]);

  const registerWithEmail = useCallback(async (payload: RegisterPayload) => {
    await ensurePersistence();
    setProfileError(null);
    const cred = await createUserWithEmailAndPassword(auth, payload.email.trim(), payload.password);
    const fbUser = cred.user;
    registeringUidRef.current = fbUser.uid;

    try {
      const cleanName = payload.fullName.trim().slice(0, 120);
      const cleanCountry = payload.country.trim().slice(0, 80);
      const cleanPhoneCode = payload.callingCode.trim().slice(0, 10);
      const cleanPhoneNumber = payload.phone.trim().slice(0, 30);
      const cleanEmail = (fbUser.email || payload.email).trim().toLowerCase().slice(0, 160);

      try {
        await updateProfile(fbUser, { displayName: cleanName });
      } catch {
        // Non-fatal: full name is also persisted in Firestore users/{uid}
      }

      const initialRole: UserRole =
        fbUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() && fbUser.emailVerified
          ? 'admin'
          : 'job_seeker';

      const newUser: Omit<UserRecord, 'createdAt' | 'updatedAt'> & { createdAt: unknown; updatedAt: unknown } = {
        uid: fbUser.uid,
        fullName: cleanName,
        email: cleanEmail,
        country: cleanCountry,
        callingCode: cleanPhoneCode,
        phone: cleanPhoneNumber,
        phoneCode: cleanPhoneCode,
        phoneNumber: cleanPhoneNumber,
        role: initialRole,
        accountStatus: 'active',
        profileCompleted: false,
        paymentStatus: 'unpaid',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      try {
        await setDoc(doc(db, 'users', fbUser.uid), newUser);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${fbUser.uid}`);
      }

      // Non-fatal welcome notification
      try {
        const notifId = makeUniqueId('notif');
        await setDoc(doc(db, 'notifications', notifId), {
          id: notifId,
          userId: fbUser.uid,
          title: 'Welcome to Terralink Careers',
          body: 'Your account is ready. Please verify your email and complete your employment profile to unlock applications.',
          type: 'account',
          read: false,
          createdAt: serverTimestamp(),
        });
      } catch {
        // Non-fatal
      }

      try {
        await sendEmailVerification(fbUser);
      } catch {
        // Non-fatal if verification email is rate-limited
      }

      // Send Telegram notification to recruitment owner (non-blocking, duplicate-protected on server)
      if (payload.privacyConsent) {
        void notifyTelegramApplicant({
          eventType: 'registration',
          applicantId: fbUser.uid,
          fullName: cleanName,
          country: cleanCountry,
          phone: `${cleanPhoneCode} ${cleanPhoneNumber}`.trim(),
          email: cleanEmail,
          profileStatus: 'Pending',
          privacyConsent: true,
          dedupeKey: `registration:${fbUser.uid}`,
        });
      }

      setFirebaseUser(fbUser);
      await loadUserDocuments(fbUser);
    } finally {
      registeringUidRef.current = null;
    }
  }, [ensurePersistence, loadUserDocuments]);

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    await ensurePersistence();
    setProfileError(null);
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const existing = await loadUserDocuments(cred.user);

    // Recover gracefully if an auth account exists without a Firestore profile document.
    // Never overwrites existing user data.
    if (!existing) {
      const fbUser = cred.user;
      const fallbackName = (fbUser.displayName || fbUser.email?.split('@')[0] || 'Job Seeker')
        .trim()
        .slice(0, 120);
      const safeName = fallbackName.length >= 2 ? fallbackName : 'Job Seeker';
      try {
        await setDoc(doc(db, 'users', fbUser.uid), {
          uid: fbUser.uid,
          fullName: safeName,
          email: (fbUser.email || email).trim().toLowerCase().slice(0, 160),
          country: 'Kenya',
          callingCode: '+254',
          phone: '',
          phoneCode: '+254',
          phoneNumber: '',
          role: 'job_seeker',
          accountStatus: 'active',
          profileCompleted: false,
          paymentStatus: 'unpaid',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `users/${fbUser.uid}`);
      }
      await loadUserDocuments(fbUser);
    }
    setFirebaseUser(cred.user);
  }, [ensurePersistence, loadUserDocuments]);

  const loginAsDemo = useCallback((role: DemoRole) => {
    const profile = DEMO_USERS[role];
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage errors in restricted environments
    }
    setProfileError(null);
    setFirebaseUser(null);
    setDemoUser(profile);
    setUserRecord(buildDemoUserRecord(profile));
    setSeekerProfile(null);
    setEmployerProfile(null);
    if (window.location.pathname === '/login' || window.location.pathname === '/register') {
      window.history.replaceState({}, '', '/');
    }
  }, []);

  const updateDemoUserRecord = useCallback((patch: Partial<UserRecord>) => {
    setUserRecord((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const logout = useCallback(async () => {
    if (auth.currentUser) {
      await signOut(auth).catch(() => {});
    }
    // Clear demo session and any stale app-level user/profile cache entries without touching Firebase internals
    const staleKeys = [DEMO_STORAGE_KEY, 'terralink_user', 'user', 'currentUser', 'userProfile', 'authUser'];
    try {
      for (const key of staleKeys) {
        window.localStorage.removeItem(key);
        window.sessionStorage.removeItem(key);
      }
    } catch {
      // Ignore storage access errors in restricted iframes
    }
    setDemoUser(null);
    setFirebaseUser(null);
    setUserRecord(null);
    setSeekerProfile(null);
    setEmployerProfile(null);
    setProfileError(null);
    if (window.location.pathname !== '/login') {
      window.history.pushState({}, '', '/login');
    }
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, []);

  const sendResetEmail = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const resendVerification = useCallback(async () => {
    if (!auth.currentUser) return;
    await sendEmailVerification(auth.currentUser);
  }, []);

  const refreshUserState = useCallback(async () => {
    if (demoUser) return;
    if (!auth.currentUser) return;
    await reload(auth.currentUser);
    await auth.currentUser.getIdToken(true);
    setFirebaseUser(auth.currentUser);
    await loadUserDocuments(auth.currentUser);
  }, [demoUser, loadUserDocuments]);

  const isAdmin = Boolean(
    firebaseUser &&
      ((firebaseUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() && firebaseUser.emailVerified) ||
        userRecord?.role === 'admin')
  );

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        demoUser,
        isDemoMode: Boolean(demoUser),
        userRecord,
        seekerProfile,
        employerProfile,
        platformSettings,
        authReady,
        profileError,
        isAdmin,
        emailVerified: Boolean(demoUser || firebaseUser?.emailVerified),
        registerWithEmail,
        loginWithEmail,
        loginAsDemo,
        updateDemoUserRecord,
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
