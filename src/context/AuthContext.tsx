import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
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
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  ADMIN_EMAILS,
  AdminRoleRecord,
  AGENCY_FEE_USD,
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
import { clampString, makeUniqueId } from '../lib/validation';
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
  physicalAddress?: string;
  website?: string;
  industry?: string;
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
  adminCheckReady: boolean;
  adminRole: AdminRoleRecord | null;
  profileError: string | null;
  isAdmin: boolean;
  isSuspended: boolean;
  emailVerified: boolean;
  registerWithEmail: (payload: RegisterPayload) => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  loginWithGoogle: (options?: { skipProfileCreate?: boolean }) => Promise<void>;
  loginAsDemo: (role: DemoRole) => void;
  updateDemoUserRecord: (patch: Partial<UserRecord>) => void;
  logout: (redirectPath?: string) => Promise<void>;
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
    paymentStatus: demo.role === 'hirer' ? 'exempt' : 'unpaid',
  };
}

function isVerifiedAdminEmail(fbUser: FirebaseUser | null): boolean {
  if (!fbUser?.email || !fbUser.emailVerified) return false;
  const normalized = fbUser.email.trim().toLowerCase();
  return ADMIN_EMAILS.some((email) => email.toLowerCase() === normalized);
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
  const [adminCheckReady, setAdminCheckReady] = useState(false);
  const [adminRole, setAdminRole] = useState<AdminRoleRecord | null>(null);
  const [legacyAdminDocExists, setLegacyAdminDocExists] = useState(false);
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
        const remote = snap.data() as PlatformSettings;
        setPlatformSettings({
          ...DEFAULT_PLATFORM_SETTINGS,
          ...remote,
          feeAmountUsd: remote.feeAmountUsd && remote.feeAmountUsd !== 5 ? remote.feeAmountUsd : AGENCY_FEE_USD,
        });
      }
    } catch {
      // Keep default USD 10 settings if document has not been initialized yet
    }
  }, []);

  const checkAdminRole = useCallback(async (fbUser: FirebaseUser) => {
    try {
      const [roleSnap, legacySnap] = await Promise.all([
        getDoc(doc(db, 'admin_roles', fbUser.uid)).catch(() => null),
        getDoc(doc(db, 'admins', fbUser.uid)).catch(() => null),
      ]);
      const roleData = roleSnap?.exists() ? (roleSnap.data() as AdminRoleRecord) : null;
      setAdminRole(roleData && roleData.active ? roleData : null);
      setLegacyAdminDocExists(Boolean(legacySnap?.exists()));
    } catch {
      setAdminRole(null);
      setLegacyAdminDocExists(false);
    } finally {
      setAdminCheckReady(true);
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
        setProfileError(null);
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

    await checkAdminRole(fbUser);
    return record;
  }, [checkAdminRole]);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    void testConnection().then((online) => {
      if (active && online) {
        void loadPlatformSettings();
      }
    });

    void ensurePersistence().then(() => {
      if (!active) return;
      unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
        if (!active) return;
        setProfileError(null);
        setFirebaseUser(fbUser);

        if (fbUser) {
          // Switching to a real Firebase session clears any lingering demo state
          try {
            window.localStorage.removeItem(DEMO_STORAGE_KEY);
          } catch {
            // Ignore
          }
          setDemoUser(null);

          if (registeringUidRef.current === fbUser.uid) {
            setAuthReady(true);
            return;
          }

          setAdminCheckReady(false);
          try {
            const record = await loadUserDocuments(fbUser);
            if (!active) return;
            if (!record && !isVerifiedAdminEmail(fbUser)) {
              setProfileError(
                'Your account profile could not be found. It may have been removed by an administrator. Please contact support for assistance.'
              );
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
          setAdminRole(null);
          setLegacyAdminDocExists(false);
          setAdminCheckReady(true);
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

  // Single-document real-time listener so admin payment approvals and account
  // suspensions/reactivations/deletions take effect immediately across devices.
  useEffect(() => {
    if (!authReady || !firebaseUser?.uid || demoUser) return;
    if (registeringUidRef.current === firebaseUser.uid) return;

    const userRef = doc(db, 'users', firebaseUser.uid);
    const unsub = onSnapshot(
      userRef,
      (snap) => {
        if (registeringUidRef.current === firebaseUser.uid) return;
        if (snap.exists()) {
          const live = snap.data() as UserRecord;
          setUserRecord(live);
          setProfileError(null);
        } else {
          setUserRecord(null);
          if (!isVerifiedAdminEmail(firebaseUser)) {
            setProfileError(
              'Your account profile is no longer available. It may have been removed by an administrator. Please contact support for assistance.'
            );
          }
        }
      },
      (err) => {
        console.warn('Live profile listener notice:', err.message);
      }
    );

    return () => unsub();
  }, [authReady, firebaseUser, demoUser]);

  const registerWithEmail = useCallback(async (payload: RegisterPayload) => {
    await ensurePersistence();
    setProfileError(null);
    const cred = await createUserWithEmailAndPassword(auth, payload.email.trim().toLowerCase(), payload.password);
    const fbUser = cred.user;
    registeringUidRef.current = fbUser.uid;

    try {
      const cleanName = clampString(payload.fullName, 120);
      const cleanCountry = clampString(payload.country, 80);
      const cleanPhoneCode = clampString(payload.callingCode, 10);
      const cleanPhoneNumber = clampString(payload.phone, 30);
      const cleanEmail = (fbUser.email || payload.email).trim().toLowerCase().slice(0, 160);
      const isEmployer = payload.role === 'employer';

      try {
        await updateProfile(fbUser, { displayName: cleanName });
      } catch {
        // Non-fatal
      }

      // Never allow client registration to self-assign admin role
      const initialRole: UserRole = isEmployer ? 'employer' : 'job_seeker';

      const newUser = {
        uid: fbUser.uid,
        fullName: cleanName,
        email: cleanEmail,
        country: cleanCountry,
        callingCode: cleanPhoneCode,
        phone: cleanPhoneNumber,
        phoneCode: cleanPhoneCode,
        phoneNumber: cleanPhoneNumber,
        role: initialRole,
        accountStatus: 'active' as const,
        profileCompleted: false,
        // Employers are strictly FREE and exempt from job seeker registration fees
        paymentStatus: isEmployer ? ('exempt' as const) : ('unpaid' as const),
        lastLoginAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      try {
        await setDoc(doc(db, 'users', fbUser.uid), newUser);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${fbUser.uid}`);
      }

      if (isEmployer) {
        const cleanCompany = clampString(payload.companyName || `${cleanName} Company`, 140);
        const cleanAddress = clampString(payload.physicalAddress || '', 280);
        const cleanWebsite = clampString(payload.website || '', 240);
        const cleanIndustry = clampString(payload.industry || 'General Recruitment', 80);
        try {
          await setDoc(doc(db, 'employers', fbUser.uid), {
            uid: fbUser.uid,
            companyName: cleanCompany,
            country: cleanCountry,
            physicalAddress: cleanAddress,
            industry: cleanIndustry,
            website: cleanWebsite,
            contactName: cleanName,
            contactEmail: cleanEmail,
            contactPhone: `${cleanPhoneCode} ${cleanPhoneNumber}`.trim().slice(0, 30),
            verified: false,
            approvalStatus: 'not_submitted',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `employers/${fbUser.uid}`);
        }
      }

      // Non-fatal welcome notification
      try {
        const notifId = makeUniqueId('notif');
        await setDoc(doc(db, 'notifications', notifId), {
          id: notifId,
          userId: fbUser.uid,
          title: isEmployer ? 'Welcome to Terralink Careers (Employer)' : 'Welcome to Terralink Careers',
          body: isEmployer
            ? 'Your employer account is free. Submit your company verification documents to unlock job posting.'
            : 'Your account is ready. Please verify your email and complete your employment profile to apply for international opportunities.',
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
        // Non-fatal
      }

      // Send summary Telegram notification (never includes passwords or documents)
      if (isEmployer) {
        void notifyTelegramApplicant({
          eventType: 'employer_registered',
          applicantId: fbUser.uid,
          fullName: cleanName,
          companyName: payload.companyName || cleanName,
          country: cleanCountry,
          phone: `${cleanPhoneCode} ${cleanPhoneNumber}`.trim(),
          email: cleanEmail,
          website: payload.website || '',
          privacyConsent: true,
          dedupeKey: `employer_registered:${fbUser.uid}`,
        });
      } else if (payload.privacyConsent) {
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

      setDemoUser(null);
      setFirebaseUser(fbUser);
      await loadUserDocuments(fbUser);
    } finally {
      registeringUidRef.current = null;
    }
  }, [ensurePersistence, loadUserDocuments]);

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    await ensurePersistence();
    setProfileError(null);
    setAdminCheckReady(false);
    const cred = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
    const fbUser = cred.user;
    try {
      window.localStorage.removeItem(DEMO_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setDemoUser(null);
    setFirebaseUser(fbUser);

    const existing = await loadUserDocuments(fbUser);
    if (existing) {
      // Only update lastLoginAt without overwriting profile fields or creating duplicates
      if (existing.accountStatus === 'active') {
        void updateDoc(doc(db, 'users', fbUser.uid), {
          lastLoginAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      }
    } else if (!isVerifiedAdminEmail(fbUser)) {
      setProfileError(
        'Your account profile could not be found. It may have been removed by an administrator. Please contact support for assistance.'
      );
    }
  }, [ensurePersistence, loadUserDocuments]);

  const loginWithGoogle = useCallback(async (options?: { skipProfileCreate?: boolean }) => {
    await ensurePersistence();
    setProfileError(null);
    setAdminCheckReady(false);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cred = await signInWithPopup(auth, provider);
    const fbUser = cred.user;
    registeringUidRef.current = fbUser.uid;
    try {
      try {
        window.localStorage.removeItem(DEMO_STORAGE_KEY);
      } catch {
        // Ignore
      }
      setDemoUser(null);
      setFirebaseUser(fbUser);

      let existing: UserRecord | null = null;
      try {
        existing = await loadUserDocuments(fbUser);
      } catch {
        existing = null;
      }

      if (existing) {
        if (existing.accountStatus === 'active') {
          void updateDoc(doc(db, 'users', fbUser.uid), {
            lastLoginAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          }).catch(() => {});
        }
      } else if (!options?.skipProfileCreate && !isVerifiedAdminEmail(fbUser)) {
        const cleanEmail = (fbUser.email || '').trim().toLowerCase().slice(0, 160);
        const fallbackName = (fbUser.displayName || cleanEmail.split('@')[0] || 'Job Seeker')
          .trim()
          .slice(0, 120);
        const safeName = fallbackName.length >= 2 ? fallbackName : 'Job Seeker';
        try {
          await setDoc(doc(db, 'users', fbUser.uid), {
            uid: fbUser.uid,
            fullName: safeName,
            email: cleanEmail,
            country: '',
            callingCode: '',
            phone: '',
            phoneCode: '',
            phoneNumber: '',
            role: 'job_seeker',
            accountStatus: 'active',
            profileCompleted: false,
            paymentStatus: 'unpaid',
            lastLoginAt: serverTimestamp(),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          await loadUserDocuments(fbUser);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `users/${fbUser.uid}`);
        }
      }
    } finally {
      registeringUidRef.current = null;
    }
  }, [ensurePersistence, loadUserDocuments]);

  const loginAsDemo = useCallback((role: DemoRole) => {
    const profile = DEMO_USERS[role];
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage errors
    }
    setProfileError(null);
    setFirebaseUser(null);
    setAdminRole(null);
    setLegacyAdminDocExists(false);
    setAdminCheckReady(true);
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

  const logout = useCallback(async (redirectPath = '/') => {
    if (auth.currentUser) {
      await signOut(auth).catch(() => {});
    }
    const staleKeys = [DEMO_STORAGE_KEY, 'terralink_user', 'user', 'currentUser', 'userProfile', 'authUser'];
    try {
      for (const key of staleKeys) {
        window.localStorage.removeItem(key);
        window.sessionStorage.removeItem(key);
      }
    } catch {
      // Ignore
    }
    setDemoUser(null);
    setFirebaseUser(null);
    setUserRecord(null);
    setSeekerProfile(null);
    setEmployerProfile(null);
    setAdminRole(null);
    setLegacyAdminDocExists(false);
    setAdminCheckReady(true);
    setProfileError(null);
    if (window.location.pathname !== redirectPath) {
      window.history.pushState({}, '', redirectPath);
    }
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, []);

  const sendResetEmail = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim().toLowerCase());
  }, []);

  const resendVerification = useCallback(async () => {
    if (!auth.currentUser) return;
    await sendEmailVerification(auth.currentUser);
  }, []);

  const refreshUserState = useCallback(async () => {
    if (demoUser) return;
    if (!auth.currentUser) return;
    setAdminCheckReady(false);
    await reload(auth.currentUser);
    await auth.currentUser.getIdToken(true);
    setFirebaseUser(auth.currentUser);
    await loadUserDocuments(auth.currentUser);
  }, [demoUser, loadUserDocuments]);

  const isAdmin = Boolean(
    firebaseUser &&
      (isVerifiedAdminEmail(firebaseUser) || Boolean(adminRole?.active) || legacyAdminDocExists)
  );

  const isSuspended = Boolean(!isAdmin && userRecord?.accountStatus === 'suspended');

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
        adminCheckReady,
        adminRole,
        profileError,
        isAdmin,
        isSuspended,
        emailVerified: Boolean(demoUser || firebaseUser?.emailVerified),
        registerWithEmail,
        loginWithEmail,
        loginWithGoogle,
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
