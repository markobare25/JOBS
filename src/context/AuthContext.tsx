import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AdminRoleRecord,
  DEFAULT_PLATFORM_SETTINGS,
  EmployerProfile,
  JobSeekerProfile,
  PlatformSettings,
  UserRecord,
} from '../types';
import { apiRequest } from '../lib/backend';
import { clampString } from '../lib/validation';
import { notifyTelegramApplicant } from '../lib/api';

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  emailVerified: boolean;
}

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

interface AuthSessionResponse {
  user: UserRecord | null;
  seekerProfile: JobSeekerProfile | null;
  employerProfile: EmployerProfile | null;
  isAdmin: boolean;
  adminRole: AdminRoleRecord | null;
}

interface ForgotPasswordResponse {
  ok: boolean;
  emailDeliveryConfigured?: boolean;
  emailSent?: boolean;
  message?: string;
}

interface AuthContextValue {
  firebaseUser: AuthUser | null;
  currentUser: AuthUser | null;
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
  setupFirstAdmin: (payload: { fullName: string; email: string; password: string; country?: string }) => Promise<void>;
  logout: (redirectPath?: string) => Promise<void>;
  sendResetEmail: (email: string) => Promise<ForgotPasswordResponse>;
  resetPasswordWithCode: (token: string, newPassword: string) => Promise<string>;
  resendVerification: () => Promise<void>;
  refreshUserState: () => Promise<void>;
  refreshPlatformSettings: () => Promise<void>;
  setLocalSeekerProfile: (profile: JobSeekerProfile) => void;
  setLocalEmployerProfile: (profile: EmployerProfile) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function toAuthUser(record: UserRecord | null): AuthUser | null {
  if (!record) return null;
  return {
    uid: record.uid,
    email: record.email,
    displayName: record.fullName,
    emailVerified: Boolean(record.emailVerified ?? true),
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [userRecord, setUserRecord] = useState<UserRecord | null>(null);
  const [seekerProfile, setSeekerProfile] = useState<JobSeekerProfile | null>(null);
  const [employerProfile, setEmployerProfile] = useState<EmployerProfile | null>(null);
  const [platformSettings] = useState<PlatformSettings>(DEFAULT_PLATFORM_SETTINGS);
  const [authReady, setAuthReady] = useState(false);
  const [adminCheckReady, setAdminCheckReady] = useState(false);
  const [adminRole, setAdminRole] = useState<AdminRoleRecord | null>(null);
  const [isAdminFlag, setIsAdminFlag] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const applySessionPayload = useCallback((data: AuthSessionResponse) => {
    setUserRecord(data.user || null);
    setSeekerProfile(data.seekerProfile || null);
    setEmployerProfile(data.employerProfile || null);
    setIsAdminFlag(Boolean(data.isAdmin));
    setAdminRole(data.adminRole && data.adminRole.active ? data.adminRole : null);
    setProfileError(null);
    setAdminCheckReady(true);
  }, []);

  const clearSessionState = useCallback(() => {
    setUserRecord(null);
    setSeekerProfile(null);
    setEmployerProfile(null);
    setIsAdminFlag(false);
    setAdminRole(null);
    setProfileError(null);
    setAdminCheckReady(true);
  }, []);

  const loadCurrentSession = useCallback(async () => {
    try {
      const data = await apiRequest<AuthSessionResponse>('/api/auth/me');
      applySessionPayload(data);
    } catch {
      clearSessionState();
    } finally {
      setAuthReady(true);
    }
  }, [applySessionPayload, clearSessionState]);

  useEffect(() => {
    // Clean up any legacy demo keys left over from earlier versions
    const staleKeys = ['terralink_demo_user', 'terralink_user', 'user', 'currentUser', 'userProfile', 'authUser'];
    try {
      for (const key of staleKeys) {
        window.localStorage.removeItem(key);
        window.sessionStorage.removeItem(key);
      }
    } catch {
      // Ignore storage restrictions
    }
    void loadCurrentSession();
  }, [loadCurrentSession]);

  const registerWithEmail = useCallback(
    async (payload: RegisterPayload) => {
      setProfileError(null);
      const cleanName = clampString(payload.fullName, 120);
      const cleanCountry = clampString(payload.country, 80);
      const cleanPhoneCode = clampString(payload.callingCode, 10);
      const cleanPhoneNumber = clampString(payload.phone, 30);
      const cleanEmail = payload.email.trim().toLowerCase().slice(0, 160);
      const isEmployer = payload.role === 'employer';

      const data = await apiRequest<AuthSessionResponse>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName: cleanName,
          country: cleanCountry,
          callingCode: cleanPhoneCode,
          phone: cleanPhoneNumber,
          email: cleanEmail,
          password: payload.password,
          role: payload.role,
          companyName: payload.companyName ? clampString(payload.companyName, 140) : undefined,
          physicalAddress: payload.physicalAddress ? clampString(payload.physicalAddress, 280) : undefined,
          website: payload.website ? clampString(payload.website, 240) : undefined,
          industry: payload.industry ? clampString(payload.industry, 80) : undefined,
        }),
      });

      applySessionPayload(data);

      const createdUid = data.user?.uid;
      if (createdUid) {
        if (isEmployer) {
          void notifyTelegramApplicant({
            eventType: 'employer_registered',
            applicantId: createdUid,
            fullName: cleanName,
            companyName: payload.companyName || cleanName,
            country: cleanCountry,
            phone: `${cleanPhoneCode} ${cleanPhoneNumber}`.trim(),
            email: cleanEmail,
            website: payload.website || '',
            privacyConsent: true,
            dedupeKey: `employer_registered:${createdUid}`,
          });
        } else if (payload.privacyConsent) {
          void notifyTelegramApplicant({
            eventType: 'registration',
            applicantId: createdUid,
            fullName: cleanName,
            country: cleanCountry,
            phone: `${cleanPhoneCode} ${cleanPhoneNumber}`.trim(),
            email: cleanEmail,
            profileStatus: 'Pending',
            privacyConsent: true,
            dedupeKey: `registration:${createdUid}`,
          });
        }
      }
    },
    [applySessionPayload]
  );

  const loginWithEmail = useCallback(
    async (email: string, password: string) => {
      setProfileError(null);
      setAdminCheckReady(false);
      try {
        const data = await apiRequest<AuthSessionResponse>('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password,
          }),
        });
        applySessionPayload(data);
      } catch (err) {
        setAdminCheckReady(true);
        throw err;
      }
    },
    [applySessionPayload]
  );

  const setupFirstAdmin = useCallback(
    async (payload: { fullName: string; email: string; password: string; country?: string }) => {
      setProfileError(null);
      setAdminCheckReady(false);
      try {
        const data = await apiRequest<AuthSessionResponse>('/api/admin/setup-first-admin', {
          method: 'POST',
          body: JSON.stringify({
            fullName: clampString(payload.fullName, 120),
            email: payload.email.trim().toLowerCase(),
            password: payload.password,
            country: clampString(payload.country || 'Kenya', 80),
          }),
        });
        applySessionPayload(data);
      } catch (err) {
        setAdminCheckReady(true);
        throw err;
      }
    },
    [applySessionPayload]
  );

  const logout = useCallback(
    async (redirectPath = '/') => {
      await apiRequest('/api/auth/logout', { method: 'POST' }).catch(() => {});
      clearSessionState();
      if (window.location.pathname !== redirectPath) {
        window.history.pushState({}, '', redirectPath);
      }
      window.dispatchEvent(new PopStateEvent('popstate'));
    },
    [clearSessionState]
  );

  const sendResetEmail = useCallback(async (email: string) => {
    return apiRequest<ForgotPasswordResponse>('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email: email.trim().toLowerCase() }),
    });
  }, []);

  const resetPasswordWithCode = useCallback(async (token: string, newPassword: string) => {
    const res = await apiRequest<{ ok: boolean; message?: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token: token.trim(), newPassword }),
    });
    return res.message || 'Password updated. You can now sign in with your new password.';
  }, []);

  const resendVerification = useCallback(async () => {
    // Email verification is enabled automatically for accounts created via server authentication
    await loadCurrentSession();
  }, [loadCurrentSession]);

  const refreshUserState = useCallback(async () => {
    await loadCurrentSession();
  }, [loadCurrentSession]);

  const refreshPlatformSettings = useCallback(async () => {
    // Settings remain available via server defaults
  }, []);

  const currentUser = toAuthUser(userRecord);
  const isAdmin = Boolean(currentUser && (isAdminFlag || userRecord?.role === 'admin' || adminRole?.active));
  const isSuspended = Boolean(!isAdmin && userRecord?.accountStatus === 'suspended');

  return (
    <AuthContext.Provider
      value={{
        firebaseUser: currentUser,
        currentUser,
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
        emailVerified: Boolean(currentUser?.emailVerified ?? true),
        registerWithEmail,
        loginWithEmail,
        setupFirstAdmin,
        logout,
        sendResetEmail,
        resetPasswordWithCode,
        resendVerification,
        refreshUserState,
        refreshPlatformSettings,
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
