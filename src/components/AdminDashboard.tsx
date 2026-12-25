import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Eye,
  EyeOff,
  History,
  LayoutDashboard,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  UserX,
  X,
  XCircle,
} from 'lucide-react';
import {
  ADMIN_EMAILS,
  AdminRoleRecord,
  ApplicationRecord,
  AuditLogRecord,
  EmployerProfile,
  JobSeekerProfile,
  PaymentRecord,
  UserRecord,
} from '../types';
import { useAuth } from '../context/AuthContext';
import { formatAmountWithCode } from '../lib/exchangeRates';
import { db, extractSafeErrorMessage, handleFirestoreError, OperationType } from '../lib/firebase';
import { clampString, isSafeHttpUrl, isValidEmail, makeUniqueId } from '../lib/validation';

interface AdminDashboardProps {
  onBackHome: () => void;
}

type AdminTab = 'overview' | 'users' | 'payments' | 'roles' | 'logs';

function formatDate(value?: { toDate?: () => Date; toMillis?: () => number } | string): string {
  if (!value) return '—';
  try {
    const d = typeof value === 'string' ? new Date(value) : value.toDate ? value.toDate() : null;
    if (!d || Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return '—';
  }
}

function formatDateTime(value?: { toDate?: () => Date; toMillis?: () => number } | string): string {
  if (!value) return '—';
  try {
    const d = typeof value === 'string' ? new Date(value) : value.toDate ? value.toDate() : null;
    if (!d || Number.isNaN(d.getTime())) return '—';
    return d.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

function getMillis(value?: { toMillis?: () => number } | string): number {
  if (!value) return 0;
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return value.toMillis ? value.toMillis() : 0;
}

export function AdminDashboard({ onBackHome }: AdminDashboardProps) {
  const {
    firebaseUser,
    authReady,
    adminCheckReady,
    isAdmin,
    emailVerified,
    loginWithEmail,
    loginWithGoogle,
    sendResetEmail,
    resendVerification,
    refreshUserState,
    logout,
  } = useAuth();

  // Admin login gate state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginMode, setLoginMode] = useState<'login' | 'forgot'>('login');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authInfo, setAuthInfo] = useState('');

  // Portal state
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [adminRoles, setAdminRoles] = useState<AdminRoleRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState('');
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  // User filters
  const [userSearch, setUserSearch] = useState('');
  const [userCountryFilter, setUserCountryFilter] = useState('all');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [userStatusFilter, setUserStatusFilter] = useState('all');
  const [userPaymentFilter, setUserPaymentFilter] = useState('all');

  // Payment filters
  const [paymentSearch, setPaymentSearch] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<'all' | 'pending' | 'confirmed' | 'rejected' | 'failed' | 'refunded'>('pending');

  // User detail modal
  const [selectedUser, setSelectedUser] = useState<UserRecord | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedSeekerProfile, setSelectedSeekerProfile] = useState<JobSeekerProfile | null>(null);
  const [selectedEmployerProfile, setSelectedEmployerProfile] = useState<EmployerProfile | null>(null);

  // Suspend / Reactivate / Delete modals
  const [suspendTarget, setSuspendTarget] = useState<UserRecord | null>(null);
  const [suspendReason, setSuspendReason] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<UserRecord | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  // Payment review modal
  const [reviewPayment, setReviewPayment] = useState<PaymentRecord | null>(null);
  const [reviewDecision, setReviewDecision] = useState<'confirmed' | 'rejected'>('confirmed');
  const [reviewNote, setReviewNote] = useState('');

  // Grant admin role state
  const [grantIdentifier, setGrantIdentifier] = useState('');
  const [grantRoleType, setGrantRoleType] = useState<'admin' | 'super_admin'>('admin');
  const [grantBusy, setGrantBusy] = useState(false);

  const showToast = useCallback((kind: 'success' | 'error', text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }, []);

  const loadAdminData = useCallback(async () => {
    if (!firebaseUser || !isAdmin) return;
    setDataLoading(true);
    setDataError('');
    try {
      const [uSnap, pSnap, aSnap, rSnap, lSnap] = await Promise.all([
        getDocs(query(collection(db, 'users'), limit(500))),
        getDocs(query(collection(db, 'payments'), limit(300))),
        getDocs(query(collection(db, 'applications'), limit(500))),
        getDocs(query(collection(db, 'admin_roles'), limit(100))),
        getDocs(query(collection(db, 'admin_audit_logs'), limit(150))),
      ]);

      const userRows = uSnap.docs
        .map((d) => d.data() as UserRecord)
        .sort((a, b) => getMillis(b.createdAt) - getMillis(a.createdAt));
      const paymentRows = pSnap.docs
        .map((d) => d.data() as PaymentRecord)
        .sort((a, b) => getMillis(b.createdAt) - getMillis(a.createdAt));
      const appRows = aSnap.docs.map((d) => d.data() as ApplicationRecord);
      const roleRows = rSnap.docs
        .map((d) => d.data() as AdminRoleRecord)
        .sort((a, b) => getMillis(b.grantedAt) - getMillis(a.grantedAt));
      const logRows = lSnap.docs
        .map((d) => d.data() as AuditLogRecord)
        .sort((a, b) => getMillis(b.createdAt) - getMillis(a.createdAt));

      setUsers(userRows);
      setPayments(paymentRows);
      setApplications(appRows);
      setAdminRoles(roleRows);
      setAuditLogs(logRows);
    } catch (err) {
      setDataError(extractSafeErrorMessage(err, 'Unable to load administrator data.'));
    } finally {
      setDataLoading(false);
    }
  }, [firebaseUser, isAdmin]);

  useEffect(() => {
    if (firebaseUser && isAdmin && adminCheckReady) {
      void loadAdminData();
    }
  }, [firebaseUser, isAdmin, adminCheckReady, loadAdminData]);

  const appCountsByUid = useMemo(() => {
    const map = new Map<string, number>();
    for (const app of applications) {
      map.set(app.seekerId, (map.get(app.seekerId) ?? 0) + 1);
    }
    return map;
  }, [applications]);

  const countries = useMemo(() => {
    const set = new Set<string>();
    for (const u of users) {
      if (u.country && u.country.trim()) set.add(u.country.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (userCountryFilter !== 'all' && (u.country || '') !== userCountryFilter) return false;
      if (userRoleFilter !== 'all' && u.role !== userRoleFilter) return false;
      if (userStatusFilter !== 'all' && u.accountStatus !== userStatusFilter) return false;
      if (userPaymentFilter !== 'all' && u.paymentStatus !== userPaymentFilter) return false;
      if (!q) return true;
      const fullPhone = `${u.callingCode || u.phoneCode || ''}${u.phone || u.phoneNumber || ''}`.toLowerCase();
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        fullPhone.includes(q) ||
        u.uid.toLowerCase().includes(q)
      );
    });
  }, [users, userSearch, userCountryFilter, userRoleFilter, userStatusFilter, userPaymentFilter]);

  const filteredPayments = useMemo(() => {
    const q = paymentSearch.trim().toLowerCase();
    return payments.filter((p) => {
      if (paymentStatusFilter !== 'all' && p.status !== paymentStatusFilter) return false;
      if (!q) return true;
      return (
        p.userName.toLowerCase().includes(q) ||
        p.userEmail.toLowerCase().includes(q) ||
        p.userId.toLowerCase().includes(q) ||
        p.reference.toLowerCase().includes(q) ||
        p.method.toLowerCase().includes(q)
      );
    });
  }, [payments, paymentSearch, paymentStatusFilter]);

  const kpis = useMemo(() => {
    const totalUsers = users.length;
    const activeUsers = users.filter((u) => u.accountStatus === 'active').length;
    const suspendedUsers = users.filter((u) => u.accountStatus === 'suspended').length;
    const paidMembers = users.filter((u) => u.paymentStatus === 'paid').length;
    const pendingPayments = payments.filter((p) => p.status === 'pending').length;
    const totalApps = applications.length;
    return { totalUsers, activeUsers, suspendedUsers, paidMembers, pendingPayments, totalApps };
  }, [users, payments, applications]);

  const openUserDetail = async (user: UserRecord) => {
    setSelectedUser(user);
    setSelectedSeekerProfile(null);
    setSelectedEmployerProfile(null);
    setDetailLoading(true);
    try {
      if (user.role === 'job_seeker') {
        const spSnap = await getDoc(doc(db, 'job_seekers', user.uid));
        if (spSnap.exists()) setSelectedSeekerProfile(spSnap.data() as JobSeekerProfile);
      } else if (user.role === 'employer') {
        const epSnap = await getDoc(doc(db, 'employers', user.uid));
        if (epSnap.exists()) setSelectedEmployerProfile(epSnap.data() as EmployerProfile);
      }
    } catch {
      // Non-fatal
    } finally {
      setDetailLoading(false);
    }
  };

  const handleToggleSuspension = async (user: UserRecord, suspend: boolean, reasonText: string) => {
    if (!firebaseUser) return;
    if (user.uid === firebaseUser.uid && suspend) {
      showToast('error', 'You cannot suspend your own administrator account.');
      return;
    }
    setActionBusy(true);
    try {
      const batch = writeBatch(db);
      const nextStatus = suspend ? 'suspended' : 'active';
      const cleanReason = suspend ? clampString(reasonText || 'Suspended by administrator.', 400) : '';

      batch.update(doc(db, 'users', user.uid), {
        accountStatus: nextStatus,
        suspendedReason: cleanReason,
        updatedAt: serverTimestamp(),
      });

      const notifId = makeUniqueId('notif');
      batch.set(doc(db, 'notifications', notifId), {
        id: notifId,
        userId: user.uid,
        title: suspend ? 'Account Suspended' : 'Account Reactivated',
        body: suspend
          ? `Your account has been suspended. ${cleanReason}`
          : 'Your account has been reactivated. You can access your dashboard again.',
        type: 'account',
        read: false,
        createdAt: serverTimestamp(),
      });

      const logId = makeUniqueId('alog');
      batch.set(doc(db, 'admin_audit_logs', logId), {
        id: logId,
        actorUid: firebaseUser.uid,
        actorEmail: clampString(firebaseUser.email || 'admin', 160),
        action: suspend ? 'account_suspended' : 'account_reactivated',
        targetType: 'user',
        targetId: user.uid,
        details: clampString(
          `${suspend ? 'Suspended' : 'Reactivated'} ${user.email}${cleanReason ? ` — ${cleanReason}` : ''}`,
          600
        ),
        createdAt: serverTimestamp(),
      });

      await batch.commit();
      setSuspendTarget(null);
      setSuspendReason('');
      if (selectedUser?.uid === user.uid) {
        setSelectedUser({ ...selectedUser, accountStatus: nextStatus, suspendedReason: cleanReason });
      }
      showToast('success', `${user.fullName} has been ${suspend ? 'suspended' : 'reactivated'}.`);
      await loadAdminData();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      } catch (wrapped) {
        showToast('error', extractSafeErrorMessage(wrapped));
      }
    } finally {
      setActionBusy(false);
    }
  };

  const handleDeleteUser = async (user: UserRecord) => {
    if (!firebaseUser) return;
    if (user.uid === firebaseUser.uid) {
      showToast('error', 'You cannot delete your own administrator account.');
      return;
    }
    setActionBusy(true);
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'users', user.uid));
      batch.delete(doc(db, 'job_seekers', user.uid));
      batch.delete(doc(db, 'employers', user.uid));

      // Remove any active admin role for the deleted user
      if (adminRoles.some((r) => r.uid === user.uid)) {
        batch.delete(doc(db, 'admin_roles', user.uid));
      }

      const logId = makeUniqueId('alog');
      batch.set(doc(db, 'admin_audit_logs', logId), {
        id: logId,
        actorUid: firebaseUser.uid,
        actorEmail: clampString(firebaseUser.email || 'admin', 160),
        action: 'account_deleted',
        targetType: 'user',
        targetId: user.uid,
        details: clampString(`Deleted Firestore records for ${user.fullName} (${user.email})`, 600),
        createdAt: serverTimestamp(),
      });

      await batch.commit();
      setDeleteTarget(null);
      if (selectedUser?.uid === user.uid) setSelectedUser(null);
      showToast('success', `Account records removed for ${user.fullName}.`);
      await loadAdminData();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}`);
      } catch (wrapped) {
        showToast('error', extractSafeErrorMessage(wrapped));
      }
    } finally {
      setActionBusy(false);
    }
  };

  const handleReviewPayment = async () => {
    if (!firebaseUser || !reviewPayment) return;
    setActionBusy(true);
    try {
      const batch = writeBatch(db);
      const cleanNote = clampString(reviewNote, 600);
      const isApproved = reviewDecision === 'confirmed';

      batch.update(doc(db, 'payments', reviewPayment.id), {
        status: reviewDecision,
        adminNote: cleanNote,
        reviewedByUid: firebaseUser.uid,
        reviewedByEmail: clampString(firebaseUser.email || 'admin', 160),
        reviewedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const targetUser = users.find((u) => u.uid === reviewPayment.userId);
      if (targetUser) {
        if (isApproved) {
          batch.update(doc(db, 'users', targetUser.uid), {
            paymentStatus: 'paid',
            updatedAt: serverTimestamp(),
          });
        } else if (targetUser.paymentStatus !== 'paid' && targetUser.paymentStatus !== 'exempt') {
          batch.update(doc(db, 'users', targetUser.uid), {
            paymentStatus: 'unpaid',
            updatedAt: serverTimestamp(),
          });
        }
      }

      const notifId = makeUniqueId('notif');
      batch.set(doc(db, 'notifications', notifId), {
        id: notifId,
        userId: reviewPayment.userId,
        title: isApproved ? 'Payment Approved — Membership Active' : 'Payment Proof Rejected',
        body: isApproved
          ? `Your payment (${reviewPayment.reference}) has been approved. You can now apply for eligible jobs and scholarships.${cleanNote ? ` Note: ${cleanNote}` : ''}`
          : `Your payment (${reviewPayment.reference}) could not be verified.${cleanNote ? ` Reason: ${cleanNote}` : ' Please contact support or submit updated proof.'}`,
        type: 'payment',
        read: false,
        createdAt: serverTimestamp(),
      });

      const logId = makeUniqueId('alog');
      batch.set(doc(db, 'admin_audit_logs', logId), {
        id: logId,
        actorUid: firebaseUser.uid,
        actorEmail: clampString(firebaseUser.email || 'admin', 160),
        action: isApproved ? 'payment_approved' : 'payment_rejected',
        targetType: 'payment',
        targetId: reviewPayment.id,
        details: clampString(
          `${isApproved ? 'Approved' : 'Rejected'} ${reviewPayment.reference} (${formatAmountWithCode(reviewPayment.localAmount, reviewPayment.currency)}) for ${reviewPayment.userEmail}${cleanNote ? ` — Note: ${cleanNote}` : ''}`,
          600
        ),
        createdAt: serverTimestamp(),
      });

      await batch.commit();
      setReviewPayment(null);
      setReviewNote('');
      showToast(
        'success',
        `Payment ${reviewPayment.reference} ${isApproved ? 'approved' : 'rejected'}.`
      );
      await loadAdminData();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `payments/${reviewPayment.id}`);
      } catch (wrapped) {
        showToast('error', extractSafeErrorMessage(wrapped));
      }
    } finally {
      setActionBusy(false);
    }
  };

  const handleGrantAdminRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    const raw = grantIdentifier.trim();
    if (!raw) {
      showToast('error', 'Enter a registered user email or UID.');
      return;
    }

    const matchedUser =
      users.find((u) => u.email.toLowerCase() === raw.toLowerCase()) ||
      users.find((u) => u.uid === raw);

    if (!matchedUser) {
      showToast('error', 'No registered user found with that email or UID.');
      return;
    }

    setGrantBusy(true);
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'admin_roles', matchedUser.uid), {
        uid: matchedUser.uid,
        email: clampString(matchedUser.email.toLowerCase(), 160),
        fullName: clampString(matchedUser.fullName, 120),
        role: grantRoleType,
        active: true,
        grantedByUid: firebaseUser.uid,
        grantedByEmail: clampString(firebaseUser.email || 'admin', 160),
        grantedAt: serverTimestamp(),
      });

      const logId = makeUniqueId('alog');
      batch.set(doc(db, 'admin_audit_logs', logId), {
        id: logId,
        actorUid: firebaseUser.uid,
        actorEmail: clampString(firebaseUser.email || 'admin', 160),
        action: 'admin_role_granted',
        targetType: 'admin_role',
        targetId: matchedUser.uid,
        details: clampString(`Granted ${grantRoleType} role to ${matchedUser.email}`, 600),
        createdAt: serverTimestamp(),
      });

      await batch.commit();
      setGrantIdentifier('');
      showToast('success', `Granted ${grantRoleType} access to ${matchedUser.email}.`);
      await loadAdminData();
    } catch (err) {
      showToast('error', extractSafeErrorMessage(err));
    } finally {
      setGrantBusy(false);
    }
  };

  const handleToggleAdminRole = async (roleRec: AdminRoleRecord) => {
    if (!firebaseUser) return;
    if (roleRec.uid === firebaseUser.uid && roleRec.active) {
      showToast('error', 'You cannot revoke your own active administrator access.');
      return;
    }
    setActionBusy(true);
    try {
      const batch = writeBatch(db);
      const nextActive = !roleRec.active;
      batch.update(doc(db, 'admin_roles', roleRec.uid), {
        active: nextActive,
        grantedByUid: firebaseUser.uid,
        grantedByEmail: clampString(firebaseUser.email || 'admin', 160),
      });

      const logId = makeUniqueId('alog');
      batch.set(doc(db, 'admin_audit_logs', logId), {
        id: logId,
        actorUid: firebaseUser.uid,
        actorEmail: clampString(firebaseUser.email || 'admin', 160),
        action: nextActive ? 'admin_role_reactivated' : 'admin_role_revoked',
        targetType: 'admin_role',
        targetId: roleRec.uid,
        details: clampString(`${nextActive ? 'Reactivated' : 'Revoked'} admin access for ${roleRec.email}`, 600),
        createdAt: serverTimestamp(),
      });

      await batch.commit();
      showToast('success', `${nextActive ? 'Reactivated' : 'Revoked'} access for ${roleRec.email}.`);
      await loadAdminData();
    } catch (err) {
      showToast('error', extractSafeErrorMessage(err));
    } finally {
      setActionBusy(false);
    }
  };

  const handleAdminAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthInfo('');

    if (!isValidEmail(loginEmail)) {
      setAuthError('Please enter a valid administrator email address.');
      return;
    }

    setAuthSubmitting(true);
    try {
      if (loginMode === 'forgot') {
        await sendResetEmail(loginEmail);
        setAuthInfo('Password reset link sent. Please check your inbox.');
      } else {
        if (!loginPassword) {
          setAuthError('Please enter your password.');
          return;
        }
        await loginWithEmail(loginEmail, loginPassword);
        setLoginPassword('');
      }
    } catch (err) {
      setAuthError(extractSafeErrorMessage(err));
    } finally {
      setAuthSubmitting(false);
    }
  };

  // Loading gate
  if (!authReady || (firebaseUser && !adminCheckReady)) {
    return (
      <div className="min-h-screen bg-[#F7F5F5] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-7 h-7 animate-spin text-[#A94F68]" />
        <p className="font-display text-sm font-medium text-[#242124]">Verifying administrator access...</p>
      </div>
    );
  }

  // Unauthenticated Admin Sign-In
  if (!firebaseUser) {
    return (
      <div className="min-h-screen bg-[#F7F5F5] flex flex-col">
        <header className="bg-white border-b border-[#EBE2E2]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#242124] hover:text-[#A94F68] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Terralink Careers</span>
            </button>
            <span className="text-xs font-semibold text-[#8D3E54] bg-[#F1DCE8] px-3 py-1 rounded-full">
              Admin Portal
            </span>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-md bg-white rounded-[28px] border border-[#EBE2E2] shadow-sm p-7 sm:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#242124] text-white flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h1 className="font-display text-2xl font-bold text-[#242124]">
                {loginMode === 'forgot' ? 'Reset Admin Password' : 'Administrator Sign In'}
              </h1>
              <p className="text-xs text-[#777078]">
                Authorized Terralink Careers administrators only.
              </p>
            </div>

            {authError && (
              <div className="rounded-2xl bg-[#FDF2F4] border border-[#F0CCD6] p-3.5 text-xs text-[#8D3E54]">
                {authError}
              </div>
            )}
            {authInfo && (
              <div className="rounded-2xl bg-[#E9EED8] border border-[#D4DFC5] p-3.5 text-xs text-[#354624]">
                {authInfo}
              </div>
            )}

            {loginMode === 'login' && (
              <div className="space-y-3">
                <button
                  type="button"
                  disabled={authSubmitting}
                  onClick={async () => {
                    setAuthError('');
                    setAuthInfo('');
                    setAuthSubmitting(true);
                    try {
                      await loginWithGoogle({ skipProfileCreate: true });
                    } catch (err) {
                      setAuthError(extractSafeErrorMessage(err));
                    } finally {
                      setAuthSubmitting(false);
                    }
                  }}
                  className="w-full h-12 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <span>Sign in with Google</span>
                </button>
                <div className="flex items-center gap-3 text-xs text-[#777078]">
                  <div className="flex-1 h-px bg-[#EBE2E2]" />
                  <span>or use admin email</span>
                  <div className="flex-1 h-px bg-[#EBE2E2]" />
                </div>
              </div>
            )}

            <form onSubmit={handleAdminAuthSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#242124]">Email address</label>
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full h-12 rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white px-4 text-sm outline-none"
                />
              </div>

              {loginMode === 'login' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#242124]">Password</label>
                  <div className="relative">
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full h-12 rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white pl-4 pr-12 text-sm outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-[#777078] hover:text-[#242124] cursor-pointer"
                    >
                      {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full h-12 rounded-full bg-[#242124] hover:bg-[#3B363B] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {authSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{loginMode === 'forgot' ? 'Send Reset Link' : 'Sign In to Admin Portal'}</span>
              </button>
            </form>

            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => {
                  setLoginMode(loginMode === 'login' ? 'forgot' : 'login');
                  setAuthError('');
                  setAuthInfo('');
                }}
                className="text-xs font-semibold text-[#A94F68] hover:underline cursor-pointer"
              >
                {loginMode === 'login' ? 'Forgot password?' : 'Back to sign in'}
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Signed in, but unauthorized
  if (!isAdmin) {
    const matchesAdminEmail = ADMIN_EMAILS.some(
      (e) => e.toLowerCase() === firebaseUser.email?.toLowerCase()
    );
    return (
      <div className="min-h-screen bg-[#F7F5F5] flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-md w-full bg-white rounded-[28px] border border-[#EBE2E2] shadow-sm p-7 sm:p-8 text-center space-y-5">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FDF2F4] text-[#8D3E54] flex items-center justify-center">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-[#242124]">
              {matchesAdminEmail && !emailVerified ? 'Verify Your Email' : 'Access Denied'}
            </h1>
            <p className="text-sm text-[#5E575D] leading-relaxed">
              {matchesAdminEmail && !emailVerified
                ? `Your account (${firebaseUser.email}) must verify its email address before entering the Admin Dashboard.`
                : `Your account (${firebaseUser.email}) does not have administrator permissions to access this portal.`}
            </p>
          </div>

          <div className="space-y-2.5">
            {matchesAdminEmail && !emailVerified && (
              <>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await resendVerification();
                      showToast('success', 'Verification email sent. Check your inbox.');
                    } catch (err) {
                      showToast('error', extractSafeErrorMessage(err));
                    }
                  }}
                  className="w-full h-11 rounded-full bg-[#A94F68] text-white font-semibold text-sm cursor-pointer"
                >
                  Resend Verification Email
                </button>
                <button
                  type="button"
                  onClick={() => void refreshUserState()}
                  className="w-full h-11 rounded-full border border-[#EBE2E2] hover:border-[#A94F68] text-[#242124] font-semibold text-sm cursor-pointer"
                >
                  I Have Verified — Refresh
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => void logout('/admin')}
              className="w-full h-11 rounded-full bg-[#242124] text-white font-semibold text-sm cursor-pointer"
            >
              Sign Out & Switch Account
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="w-full h-11 rounded-full border border-[#EBE2E2] text-[#5E575D] font-semibold text-sm cursor-pointer"
            >
              Return to Terralink Careers
            </button>
          </div>
          {toast && (
            <div className={`rounded-2xl p-3 text-xs ${toast.kind === 'success' ? 'bg-[#E9EED8] text-[#354624]' : 'bg-[#FDF2F4] text-[#8D3E54]'}`}>
              {toast.text}
            </div>
          )}
        </div>
      </div>
    );
  }

  const userPayments = selectedUser ? payments.filter((p) => p.userId === selectedUser.uid) : [];
  const userApps = selectedUser ? applications.filter((a) => a.seekerId === selectedUser.uid) : [];

  return (
    <div className="min-h-screen bg-[#F7F5F5] text-[#242124]">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EBE2E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#242124] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-sm sm:text-base font-bold leading-tight truncate">
                Terralink Admin
              </p>
              <p className="text-[11px] text-[#777078] truncate">{firebaseUser.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadAdminData()}
              disabled={dataLoading}
              className="h-9 px-3 rounded-full border border-[#EBE2E2] hover:border-[#A94F68] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${dataLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="hidden sm:inline-flex h-9 px-3.5 rounded-full border border-[#EBE2E2] hover:border-[#A94F68] text-xs font-semibold items-center gap-1.5 cursor-pointer"
            >
              <span>Site</span>
            </button>
            <button
              type="button"
              onClick={() => void logout('/admin')}
              className="h-9 px-3.5 rounded-full bg-[#242124] hover:bg-[#3A353A] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {toast && (
          <div
            className={`rounded-2xl px-4 py-3 text-sm font-medium flex items-center justify-between gap-3 ${
              toast.kind === 'success'
                ? 'bg-[#E9EED8] text-[#354624] border border-[#D4DFC5]'
                : 'bg-[#FDF2F4] text-[#8D3E54] border border-[#F0CCD6]'
            }`}
          >
            <span>{toast.text}</span>
            <button type="button" onClick={() => setToast(null)} className="cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {dataError && (
          <div className="rounded-2xl bg-[#FDF2F4] border border-[#F0CCD6] p-4 text-sm text-[#8D3E54] flex items-start gap-2.5">
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{dataError}</span>
          </div>
        )}

        {/* Navigation tabs */}
        <nav className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'users', label: `Users (${users.length})`, icon: Users },
              {
                id: 'payments',
                label: `Payment Management${kpis.pendingPayments > 0 ? ` (${kpis.pendingPayments})` : ''}`,
                icon: CreditCard,
              },
              { id: 'roles', label: 'Admin Roles', icon: ShieldCheck },
              { id: 'logs', label: 'Audit Logs', icon: History },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`h-10 px-4 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#A94F68] text-white'
                    : 'bg-white border border-[#EBE2E2] text-[#5E575D] hover:text-[#242124] hover:border-[#A94F68]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              <KpiCard label="Registered Users" value={kpis.totalUsers} tone="lavender" />
              <KpiCard label="Active Accounts" value={kpis.activeUsers} tone="sage" />
              <KpiCard label="Suspended Accounts" value={kpis.suspendedUsers} tone="stone" />
              <KpiCard label="Paid Members" value={kpis.paidMembers} tone="sage" />
              <KpiCard label="Pending Payments" value={kpis.pendingPayments} tone="lavender" />
              <KpiCard label="Total Applications" value={kpis.totalApps} tone="periwinkle" />
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <section className="bg-white rounded-[28px] border border-[#EBE2E2] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold">Pending Payment Approvals</h2>
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentStatusFilter('pending');
                      setActiveTab('payments');
                    }}
                    className="text-xs font-semibold text-[#A94F68] hover:underline cursor-pointer"
                  >
                    Open Payment Management
                  </button>
                </div>
                {payments.filter((p) => p.status === 'pending').length === 0 ? (
                  <p className="text-sm text-[#777078]">No pending payments awaiting review.</p>
                ) : (
                  <div className="space-y-2.5">
                    {payments
                      .filter((p) => p.status === 'pending')
                      .slice(0, 5)
                      .map((p) => (
                        <div
                          key={p.id}
                          className="rounded-2xl bg-[#F7F5F5] p-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold truncate">{p.userName}</p>
                            <p className="text-xs text-[#777078] font-mono truncate">
                              {p.reference} • {formatAmountWithCode(p.localAmount, p.currency)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setReviewPayment(p);
                              setReviewDecision('confirmed');
                              setReviewNote('');
                            }}
                            className="h-8 px-3.5 rounded-full bg-[#A94F68] text-white text-xs font-semibold cursor-pointer shrink-0"
                          >
                            Review
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </section>

              <section className="bg-white rounded-[28px] border border-[#EBE2E2] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold">Recent Registrations</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('users')}
                    className="text-xs font-semibold text-[#A94F68] hover:underline cursor-pointer"
                  >
                    View all users
                  </button>
                </div>
                {users.length === 0 ? (
                  <p className="text-sm text-[#777078]">No registered users loaded yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {users.slice(0, 5).map((u) => (
                      <button
                        key={u.uid}
                        type="button"
                        onClick={() => void openUserDetail(u)}
                        className="w-full text-left rounded-2xl bg-[#F7F5F5] hover:bg-[#EFEBEB] p-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">{u.fullName}</p>
                          <p className="text-xs text-[#777078] truncate">
                            {u.email} • {u.country || 'No country'}
                          </p>
                        </div>
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${
                            u.role === 'employer'
                              ? 'bg-[#DDE0F2] text-[#2F3559]'
                              : 'bg-[#F1DCE8] text-[#8D3E54]'
                          }`}
                        >
                          {u.role === 'employer' ? 'Hirer' : u.role === 'admin' ? 'Admin' : 'Seeker'}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        )}

        {/* REGISTERED USERS TAB */}
        {activeTab === 'users' && (
          <section className="bg-white rounded-[28px] border border-[#EBE2E2] p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold">Registered Users</h2>
                <p className="text-xs text-[#777078]">
                  Showing {filteredUsers.length} of {users.length} accounts.
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="relative sm:col-span-2 lg:col-span-2">
                <Search className="w-4 h-4 text-[#777078] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search name, email, phone, or UID..."
                  className="w-full h-11 rounded-2xl bg-[#F7F5F5] pl-10 pr-4 text-sm outline-none focus:border-[#A94F68] border border-transparent"
                />
              </div>
              <select
                value={userCountryFilter}
                onChange={(e) => setUserCountryFilter(e.target.value)}
                className="h-11 rounded-2xl bg-[#F7F5F5] px-3 text-xs font-medium outline-none"
              >
                <option value="all">All Countries</option>
                {countries.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="h-11 rounded-2xl bg-[#F7F5F5] px-3 text-xs font-medium outline-none"
              >
                <option value="all">All Account Types</option>
                <option value="job_seeker">Job Seeker</option>
                <option value="employer">Hirer / Employer</option>
              </select>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={userStatusFilter}
                  onChange={(e) => setUserStatusFilter(e.target.value)}
                  className="h-11 rounded-2xl bg-[#F7F5F5] px-2.5 text-xs font-medium outline-none"
                >
                  <option value="all">Status: All</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
                <select
                  value={userPaymentFilter}
                  onChange={(e) => setUserPaymentFilter(e.target.value)}
                  className="h-11 rounded-2xl bg-[#F7F5F5] px-2.5 text-xs font-medium outline-none"
                >
                  <option value="all">Pay: All</option>
                  <option value="paid">Paid</option>
                  <option value="unpaid">Unpaid</option>
                  <option value="pending">Pending</option>
                  <option value="exempt">Exempt</option>
                </select>
              </div>
            </div>

            {filteredUsers.length === 0 ? (
              <p className="text-sm text-[#777078] py-8 text-center">No matching users found.</p>
            ) : (
              <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
                <table className="w-full text-left border-collapse min-w-[900px]">
                  <thead>
                    <tr className="border-b border-[#EBE2E2] text-[11px] uppercase tracking-wider text-[#777078]">
                      <th className="py-3 pr-4">User</th>
                      <th className="py-3 pr-4">Phone</th>
                      <th className="py-3 pr-4">Country</th>
                      <th className="py-3 pr-4">Registered</th>
                      <th className="py-3 pr-4">Type</th>
                      <th className="py-3 pr-4">Payment</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 pr-4 text-center">Apps</th>
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EAEA] text-xs">
                    {filteredUsers.map((u) => {
                      const phoneStr = `${u.callingCode || u.phoneCode || ''} ${u.phone || u.phoneNumber || ''}`.trim() || '—';
                      const appsCount = appCountsByUid.get(u.uid) ?? 0;
                      return (
                        <tr key={u.uid} className="hover:bg-[#FAF8F8]">
                          <td className="py-3 pr-4">
                            <p className="font-semibold text-[#242124]">{u.fullName}</p>
                            <p className="text-[#777078]">{u.email}</p>
                          </td>
                          <td className="py-3 pr-4 tabular-nums text-[#4A454B]">{phoneStr}</td>
                          <td className="py-3 pr-4 text-[#4A454B]">{u.country || '—'}</td>
                          <td className="py-3 pr-4 text-[#777078] whitespace-nowrap">{formatDate(u.createdAt)}</td>
                          <td className="py-3 pr-4">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 font-semibold ${
                                u.role === 'employer'
                                  ? 'bg-[#DDE0F2] text-[#2F3559]'
                                  : 'bg-[#F1DCE8] text-[#8D3E54]'
                              }`}
                            >
                              {u.role === 'employer' ? 'Hirer' : u.role === 'admin' ? 'Admin' : 'Job Seeker'}
                            </span>
                          </td>
                          <td className="py-3 pr-4">
                            <PaymentBadge status={u.paymentStatus} />
                          </td>
                          <td className="py-3 pr-4">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 font-semibold ${
                                u.accountStatus === 'active'
                                  ? 'bg-[#E9EED8] text-[#354624]'
                                  : 'bg-[#FDF2F4] text-[#8D3E54]'
                              }`}
                            >
                              {u.accountStatus}
                            </span>
                          </td>
                          <td className="py-3 pr-4 text-center font-semibold tabular-nums">{appsCount}</td>
                          <td className="py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => void openUserDetail(u)}
                                className="h-8 px-2.5 rounded-full border border-[#EBE2E2] hover:border-[#A94F68] font-semibold cursor-pointer"
                              >
                                View
                              </button>
                              {u.uid !== firebaseUser.uid && (
                                <>
                                  {u.accountStatus === 'active' ? (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSuspendTarget(u);
                                        setSuspendReason('');
                                      }}
                                      className="h-8 px-2.5 rounded-full bg-[#FDF2F4] hover:bg-[#F7DCE2] text-[#8D3E54] font-semibold inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <UserX className="w-3.5 h-3.5" />
                                      <span>Suspend</span>
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => void handleToggleSuspension(u, false, '')}
                                      className="h-8 px-2.5 rounded-full bg-[#E9EED8] hover:bg-[#DAE3BF] text-[#354624] font-semibold inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <UserCheck className="w-3.5 h-3.5" />
                                      <span>Activate</span>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => setDeleteTarget(u)}
                                    aria-label={`Delete ${u.fullName}`}
                                    className="h-8 w-8 rounded-full border border-[#F0CCD6] hover:bg-[#FDF2F4] text-[#8D3E54] inline-flex items-center justify-center cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* PAYMENT MANAGEMENT TAB */}
        {activeTab === 'payments' && (
          <section className="bg-white rounded-[28px] border border-[#EBE2E2] p-5 sm:p-6 space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold uppercase tracking-tight">Payment Management</h2>
              <p className="text-xs text-[#777078]">
                Review agency fee submissions and proof of payment. Approving a legitimate payment immediately unlocks eligible applications for the user.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#777078] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={paymentSearch}
                  onChange={(e) => setPaymentSearch(e.target.value)}
                  placeholder="Search by user name, email, user ID, or reference..."
                  className="w-full h-11 rounded-2xl bg-[#F7F5F5] pl-10 pr-4 text-sm outline-none focus:border-[#A94F68] border border-transparent"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['pending', 'confirmed', 'rejected', 'all'] as const).map((statusKey) => (
                  <button
                    key={statusKey}
                    type="button"
                    onClick={() => setPaymentStatusFilter(statusKey)}
                    className={`h-11 px-4 rounded-full text-xs font-semibold capitalize cursor-pointer ${
                      paymentStatusFilter === statusKey
                        ? 'bg-[#242124] text-white'
                        : 'bg-[#F7F5F5] text-[#5E575D] hover:text-[#242124]'
                    }`}
                  >
                    {statusKey === 'confirmed' ? 'Approved' : statusKey}
                  </button>
                ))}
              </div>
            </div>

            {filteredPayments.length === 0 ? (
              <p className="text-sm text-[#777078] py-8 text-center">No matching payment records found.</p>
            ) : (
              <div className="space-y-3">
                {filteredPayments.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-2xl bg-[#F7F5F5] border border-[#EBE2E2] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-sm text-[#242124]">{p.userName}</span>
                          <PaymentRecordBadge status={p.status} />
                        </div>
                        <p className="text-xs text-[#777078]">{p.userEmail}</p>
                        <p className="text-[11px] text-[#777078] font-mono">UID: {p.userId}</p>
                      </div>
                      <div className="text-right space-y-0.5">
                        <p className="text-sm font-bold text-[#242124] tabular-nums">
                          {formatAmountWithCode(p.localAmount, p.currency)}
                        </p>
                        <p className="text-xs text-[#777078] tabular-nums">USD {p.usdAmount.toFixed(2)}</p>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-4 gap-2 text-xs bg-white rounded-xl p-3">
                      <div>
                        <span className="text-[#777078] block text-[10px] uppercase">Reference</span>
                        <span className="font-mono font-semibold text-[#242124] break-all">{p.reference}</span>
                      </div>
                      <div>
                        <span className="text-[#777078] block text-[10px] uppercase">Method</span>
                        <span className="font-medium text-[#242124]">{p.method}</span>
                      </div>
                      <div>
                        <span className="text-[#777078] block text-[10px] uppercase">Country / Currency</span>
                        <span className="font-medium text-[#242124]">
                          {p.country} ({p.currency})
                        </span>
                      </div>
                      <div>
                        <span className="text-[#777078] block text-[10px] uppercase">Date</span>
                        <span className="font-medium text-[#242124]">{formatDateTime(p.createdAt)}</span>
                      </div>
                    </div>

                    {(p.proofNote || p.proofUrl) && (
                      <div className="text-xs bg-white rounded-xl p-3 space-y-1">
                        {p.proofNote && (
                          <p className="text-[#4A454B]">
                            <span className="font-semibold text-[#242124]">Proof note: </span>
                            {p.proofNote}
                          </p>
                        )}
                        {p.proofUrl && isSafeHttpUrl(p.proofUrl) && (
                          <a
                            href={p.proofUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#A94F68] font-semibold hover:underline"
                          >
                            <span>Open proof of payment link</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    )}

                    {(p.reviewedByEmail || p.adminNote) && (
                      <div className="text-xs bg-[#E9EED8]/50 rounded-xl p-3 text-[#354624] space-y-0.5">
                        {p.reviewedByEmail && (
                          <p className="font-semibold">
                            Reviewed by {p.reviewedByEmail} on {formatDateTime(p.reviewedAt)}
                          </p>
                        )}
                        {p.adminNote && <p>Admin note: {p.adminNote}</p>}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-end gap-2">
                      {p.status !== 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => {
                            setReviewPayment(p);
                            setReviewDecision('confirmed');
                            setReviewNote(p.adminNote || '');
                          }}
                          className="h-9 px-4 rounded-full bg-[#354624] hover:bg-[#2A381C] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve Payment</span>
                        </button>
                      )}
                      {p.status !== 'rejected' && (
                        <button
                          type="button"
                          onClick={() => {
                            setReviewPayment(p);
                            setReviewDecision('rejected');
                            setReviewNote(p.adminNote || '');
                          }}
                          className="h-9 px-4 rounded-full bg-[#FDF2F4] hover:bg-[#F7DCE2] text-[#8D3E54] border border-[#F0CCD6] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ADMIN ROLES TAB */}
        {activeTab === 'roles' && (
          <div className="grid lg:grid-cols-12 gap-6">
            <section className="lg:col-span-5 bg-white rounded-[28px] border border-[#EBE2E2] p-6 space-y-4">
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold">Grant Admin Role</h2>
                <p className="text-xs text-[#777078]">
                  Assign administrator access to an existing registered user account.
                </p>
              </div>
              <form onSubmit={handleGrantAdminRole} className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#242124]">User email or UID</label>
                  <input
                    type="text"
                    required
                    value={grantIdentifier}
                    onChange={(e) => setGrantIdentifier(e.target.value)}
                    placeholder="user@example.com or Firebase UID"
                    className="w-full h-11 rounded-2xl bg-[#F7F5F5] px-4 text-sm outline-none focus:border-[#A94F68] border border-transparent"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#242124]">Role level</label>
                  <select
                    value={grantRoleType}
                    onChange={(e) => setGrantRoleType(e.target.value as 'admin' | 'super_admin')}
                    className="w-full h-11 rounded-2xl bg-[#F7F5F5] px-4 text-sm outline-none"
                  >
                    <option value="admin">Administrator</option>
                    <option value="super_admin">Super Administrator</option>
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={grantBusy}
                  className="w-full h-11 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {grantBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                  <span>Grant Access</span>
                </button>
              </form>

              <div className="rounded-2xl bg-[#F7F5F5] p-4 text-xs text-[#5E575D] space-y-1.5">
                <p className="font-semibold text-[#242124]">Verified Primary Admins</p>
                {ADMIN_EMAILS.map((email) => (
                  <p key={email} className="font-mono text-[11px]">
                    {email}
                  </p>
                ))}
              </div>
            </section>

            <section className="lg:col-span-7 bg-white rounded-[28px] border border-[#EBE2E2] p-6 space-y-4">
              <h2 className="font-display text-lg font-bold">Assigned Admin Roles</h2>
              {adminRoles.length === 0 ? (
                <p className="text-sm text-[#777078]">
                  No additional database admin roles assigned yet. Primary verified administrators always have access.
                </p>
              ) : (
                <div className="space-y-3">
                  {adminRoles.map((r) => (
                    <div
                      key={r.uid}
                      className="rounded-2xl bg-[#F7F5F5] p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#242124]">
                          {r.fullName || r.email}
                        </p>
                        <p className="text-xs text-[#777078]">{r.email}</p>
                        <p className="text-[11px] text-[#777078] font-mono">
                          {r.role} • Granted {formatDate(r.grantedAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            r.active ? 'bg-[#E9EED8] text-[#354624]' : 'bg-[#FDF2F4] text-[#8D3E54]'
                          }`}
                        >
                          {r.active ? 'Active' : 'Revoked'}
                        </span>
                        {r.uid !== firebaseUser.uid && (
                          <button
                            type="button"
                            disabled={actionBusy}
                            onClick={() => void handleToggleAdminRole(r)}
                            className="h-8 px-3 rounded-full border border-[#EBE2E2] hover:border-[#A94F68] text-xs font-semibold cursor-pointer"
                          >
                            {r.active ? 'Revoke' : 'Restore'}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* AUDIT LOGS TAB */}
        {activeTab === 'logs' && (
          <section className="bg-white rounded-[28px] border border-[#EBE2E2] p-5 sm:p-6 space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold">Administrator Audit Logs</h2>
              <p className="text-xs text-[#777078]">
                Immutable history of payment approvals, rejections, suspensions, deletions, and role updates.
              </p>
            </div>
            {auditLogs.length === 0 ? (
              <p className="text-sm text-[#777078] py-8 text-center">No audit entries recorded yet.</p>
            ) : (
              <div className="space-y-2.5">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-2xl bg-[#F7F5F5] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#242124] text-white px-2.5 py-0.5 text-[10px] font-semibold uppercase">
                          {log.action.replace(/_/g, ' ')}
                        </span>
                        <span className="font-semibold text-[#242124]">{log.actorEmail}</span>
                      </div>
                      {log.details && <p className="text-[#4A454B] leading-relaxed">{log.details}</p>}
                    </div>
                    <span className="text-[#777078] whitespace-nowrap shrink-0">
                      {formatDateTime(log.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {/* USER DETAIL MODAL */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[28px] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-bold text-[#242124]">{selectedUser.fullName}</h3>
                <p className="text-xs text-[#777078]">{selectedUser.email}</p>
                <p className="text-[11px] font-mono text-[#777078]">UID: {selectedUser.uid}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="w-9 h-9 rounded-full bg-[#F7F5F5] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-2xl bg-[#F7F5F5] p-3">
                <span className="text-[#777078] block text-[10px] uppercase">Account Type</span>
                <span className="font-semibold capitalize">{selectedUser.role.replace('_', ' ')}</span>
              </div>
              <div className="rounded-2xl bg-[#F7F5F5] p-3">
                <span className="text-[#777078] block text-[10px] uppercase">Status</span>
                <span className="font-semibold capitalize">{selectedUser.accountStatus}</span>
              </div>
              <div className="rounded-2xl bg-[#F7F5F5] p-3">
                <span className="text-[#777078] block text-[10px] uppercase">Payment</span>
                <span className="font-semibold capitalize">{selectedUser.paymentStatus}</span>
              </div>
              <div className="rounded-2xl bg-[#F7F5F5] p-3">
                <span className="text-[#777078] block text-[10px] uppercase">Last Login</span>
                <span className="font-semibold">{formatDate(selectedUser.lastLoginAt)}</span>
              </div>
            </div>

            {detailLoading ? (
              <div className="flex items-center gap-2 text-xs text-[#777078]">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading detailed profile...</span>
              </div>
            ) : selectedSeekerProfile ? (
              <div className="rounded-2xl bg-[#F7F5F5] p-4 text-xs space-y-1.5">
                <p className="font-semibold text-[#242124] text-sm">Job Seeker Profile</p>
                <p>Preferred Title: {selectedSeekerProfile.preferredJobTitle}</p>
                <p>Category: {selectedSeekerProfile.jobCategory}</p>
                <p>Experience: {selectedSeekerProfile.yearsExperience}</p>
                <p>Education: {selectedSeekerProfile.educationLevel}</p>
                <p>Destination: {selectedSeekerProfile.preferredDestination}</p>
                <p>Skills: {selectedSeekerProfile.skills}</p>
              </div>
            ) : selectedEmployerProfile ? (
              <div className="rounded-2xl bg-[#F7F5F5] p-4 text-xs space-y-1.5">
                <p className="font-semibold text-[#242124] text-sm">Employer Profile</p>
                <p>Company: {selectedEmployerProfile.companyName}</p>
                <p>Industry: {selectedEmployerProfile.industry}</p>
                <p>Approval: {selectedEmployerProfile.approvalStatus}</p>
                <p>Address: {selectedEmployerProfile.physicalAddress || '—'}</p>
              </div>
            ) : (
              <p className="text-xs text-[#777078]">Extended profile not completed yet.</p>
            )}

            <div className="space-y-2">
              <h4 className="font-display text-sm font-bold">Payments ({userPayments.length})</h4>
              {userPayments.length === 0 ? (
                <p className="text-xs text-[#777078]">No payment records.</p>
              ) : (
                userPayments.map((p) => (
                  <div key={p.id} className="rounded-xl bg-[#F7F5F5] p-3 flex items-center justify-between text-xs gap-2">
                    <div>
                      <p className="font-mono font-semibold">{p.reference}</p>
                      <p className="text-[#777078]">
                        {p.method} • {formatAmountWithCode(p.localAmount, p.currency)}
                      </p>
                    </div>
                    <PaymentRecordBadge status={p.status} />
                  </div>
                ))
              )}
            </div>

            <div className="space-y-2">
              <h4 className="font-display text-sm font-bold">Applications ({userApps.length})</h4>
              {userApps.length === 0 ? (
                <p className="text-xs text-[#777078]">No applications submitted.</p>
              ) : (
                userApps.map((a) => (
                  <div key={a.id} className="rounded-xl bg-[#F7F5F5] p-3 flex items-center justify-between text-xs gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{a.jobTitle}</p>
                      <p className="text-[#777078] truncate">
                        {a.companyName} • {a.destinationCountry}
                      </p>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold capitalize shrink-0">
                      {a.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* PAYMENT REVIEW MODAL */}
      {reviewPayment && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[28px] max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="font-display text-lg font-bold text-[#242124]">
              {reviewDecision === 'confirmed' ? 'Approve Payment' : 'Reject Payment'}
            </h3>
            <div className="rounded-2xl bg-[#F7F5F5] p-3.5 text-xs space-y-1">
              <p className="font-semibold text-[#242124]">{reviewPayment.userName}</p>
              <p className="text-[#777078]">{reviewPayment.userEmail}</p>
              <p className="font-mono font-semibold text-[#242124]">
                Ref: {reviewPayment.reference} — {formatAmountWithCode(reviewPayment.localAmount, reviewPayment.currency)}
              </p>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#242124]">
                Internal Admin Note {reviewDecision === 'rejected' ? '(recommended)' : '(optional)'}
              </label>
              <textarea
                rows={3}
                maxLength={600}
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="Add verification details or reason..."
                className="w-full rounded-2xl bg-[#F7F5F5] px-4 py-3 text-sm outline-none focus:border-[#A94F68] border border-transparent resize-none"
              />
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void handleReviewPayment()}
                className={`flex-1 h-11 rounded-full text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 ${
                  reviewDecision === 'confirmed' ? 'bg-[#354624]' : 'bg-[#8D3E54]'
                }`}
              >
                {actionBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{reviewDecision === 'confirmed' ? 'Confirm Approval' : 'Confirm Rejection'}</span>
              </button>
              <button
                type="button"
                onClick={() => setReviewPayment(null)}
                className="h-11 px-5 rounded-full border border-[#EBE2E2] text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUSPEND MODAL */}
      {suspendTarget && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[28px] max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="font-display text-lg font-bold text-[#242124]">Suspend Account</h3>
            <p className="text-xs text-[#5E575D]">
              Suspending <span className="font-semibold text-[#242124]">{suspendTarget.fullName}</span> ({suspendTarget.email}) will immediately block access to protected features.
            </p>
            <textarea
              rows={3}
              maxLength={400}
              value={suspendReason}
              onChange={(e) => setSuspendReason(e.target.value)}
              placeholder="Reason for suspension (optional, shown to user)..."
              className="w-full rounded-2xl bg-[#F7F5F5] px-4 py-3 text-sm outline-none focus:border-[#A94F68] border border-transparent resize-none"
            />
            <div className="flex gap-2.5">
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void handleToggleSuspension(suspendTarget, true, suspendReason)}
                className="flex-1 h-11 rounded-full bg-[#8D3E54] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {actionBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Suspend Account</span>
              </button>
              <button
                type="button"
                onClick={() => setSuspendTarget(null)}
                className="h-11 px-5 rounded-full border border-[#EBE2E2] text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[28px] max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="font-display text-lg font-bold text-[#8D3E54]">Delete Account Records</h3>
            <p className="text-xs text-[#5E575D] leading-relaxed">
              This permanently removes the Firestore user profile, seeker/employer profile, and active role records for{' '}
              <span className="font-semibold text-[#242124]">{deleteTarget.fullName}</span> ({deleteTarget.email}) and revokes their portal access immediately.
            </p>
            <p className="text-[11px] text-[#777078] bg-[#F7F5F5] rounded-xl p-3">
              Note: Historical audit logs and payments are preserved for accounting. Removing the underlying Firebase Auth sign-in credential requires server-side Admin SDK access on an upgraded project.
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void handleDeleteUser(deleteTarget)}
                className="flex-1 h-11 rounded-full bg-[#8D3E54] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {actionBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Confirm Delete</span>
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="h-11 px-5 rounded-full border border-[#EBE2E2] text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function KpiCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: 'lavender' | 'periwinkle' | 'stone' | 'sage';
}) {
  const bg =
    tone === 'sage'
      ? 'bg-[#E9EED8]'
      : tone === 'periwinkle'
      ? 'bg-[#DDE0F2]'
      : tone === 'lavender'
      ? 'bg-[#F1DCE8]'
      : 'bg-[#EBE2E2]';
  return (
    <div className={`${bg} rounded-[24px] p-5 space-y-1`}>
      <p className="text-xs font-semibold text-[#4A454B]">{label}</p>
      <p className="font-display text-3xl font-bold text-[#242124] tabular-nums">{value}</p>
    </div>
  );
}

function PaymentBadge({ status }: { status: UserRecord['paymentStatus'] }) {
  const styles =
    status === 'paid'
      ? 'bg-[#E9EED8] text-[#354624]'
      : status === 'exempt'
      ? 'bg-[#DDE0F2] text-[#2F3559]'
      : status === 'pending'
      ? 'bg-[#F1DCE8] text-[#8D3E54]'
      : 'bg-[#EBE2E2] text-[#4A454B]';
  return <span className={`inline-block rounded-full px-2.5 py-0.5 font-semibold capitalize ${styles}`}>{status}</span>;
}

function PaymentRecordBadge({ status }: { status: PaymentRecord['status'] }) {
  const styles =
    status === 'confirmed'
      ? 'bg-[#E9EED8] text-[#354624]'
      : status === 'rejected' || status === 'failed'
      ? 'bg-[#FDF2F4] text-[#8D3E54]'
      : status === 'refunded'
      ? 'bg-[#DDE0F2] text-[#2F3559]'
      : 'bg-[#F1DCE8] text-[#8D3E54]';
  const label = status === 'confirmed' ? 'Approved' : status;
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${styles}`}>{label}</span>;
}
