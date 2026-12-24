import React, { useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  BarChart3,
  Briefcase,
  Building2,
  CreditCard,
  Download,
  FileCheck2,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Plane,
  Settings,
  Users,
} from 'lucide-react';
import {
  ApplicationRecord,
  AuditLogRecord,
  DocumentRecord,
  EmployerProfile,
  JobRecord,
  MessageRecord,
  PaymentRecord,
  PlatformSettings,
  SAMPLE_DEMO_JOBS,
  UserRecord,
} from '../types';
import { useAuth } from '../context/AuthContext';
import { db, extractSafeErrorMessage } from '../lib/firebase';
import { clampString, formatLocalCurrency, makeUniqueId } from '../lib/validation';
import { VisaServicesView } from './VisaServicesView';

type AdminTab =
  | 'overview'
  | 'seekers'
  | 'employers'
  | 'jobs'
  | 'applications'
  | 'payments'
  | 'messages'
  | 'visa'
  | 'documents'
  | 'reports'
  | 'settings';

interface AdminDashboardProps {
  onRefreshPublicJobs: () => Promise<void>;
}

export function AdminDashboard({ onRefreshPublicJobs }: AdminDashboardProps) {
  const { firebaseUser, userRecord, platformSettings, refreshPlatformSettings, logout } = useAuth();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [employers, setEmployers] = useState<EmployerProfile[]>([]);
  const [jobs, setJobs] = useState<JobRecord[]>([]);
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);

  const [countryFilter, setCountryFilter] = useState('');
  const [paySearch, setPaySearch] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Settings draft
  const [settingsDraft, setSettingsDraft] = useState<PlatformSettings>(platformSettings);

  useEffect(() => {
    setSettingsDraft(platformSettings);
  }, [platformSettings]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [uSnap, eSnap, jSnap, aSnap, pSnap, mSnap, dSnap, lSnap] = await Promise.all([
        getDocs(collection(db, 'users')),
        getDocs(collection(db, 'employers')),
        getDocs(collection(db, 'jobs')),
        getDocs(collection(db, 'applications')),
        getDocs(collection(db, 'payments')),
        getDocs(collection(db, 'messages')),
        getDocs(collection(db, 'documents')),
        getDocs(collection(db, 'audit_logs')),
      ]);
      setUsers(uSnap.docs.map((d) => d.data() as UserRecord));
      setEmployers(eSnap.docs.map((d) => d.data() as EmployerProfile));
      setJobs(jSnap.docs.map((d) => d.data() as JobRecord));
      setApplications(aSnap.docs.map((d) => d.data() as ApplicationRecord));
      setPayments(pSnap.docs.map((d) => d.data() as PaymentRecord));
      setMessages(mSnap.docs.map((d) => d.data() as MessageRecord));
      setDocuments(dSnap.docs.map((d) => d.data() as DocumentRecord));
      setAuditLogs(lSnap.docs.map((d) => d.data() as AuditLogRecord).slice(0, 30));
    } catch (err) {
      setError(extractSafeErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const writeAudit = async (action: string, targetType: string, targetId: string, details: string) => {
    if (!firebaseUser) return;
    const logId = makeUniqueId('log');
    try {
      await setDoc(doc(db, 'audit_logs', logId), {
        id: logId,
        actorUid: firebaseUser.uid,
        actorEmail: clampString(firebaseUser.email || userRecord?.email || 'admin', 160),
        action: clampString(action, 140),
        targetType: clampString(targetType, 60),
        targetId: clampString(targetId, 128),
        details: clampString(details, 600),
        createdAt: serverTimestamp(),
      });
    } catch {
      // Audit best-effort
    }
  };

  const handleSeedSamples = async () => {
    setError('');
    setFeedback('');
    try {
      for (const job of SAMPLE_DEMO_JOBS) {
        await setDoc(doc(db, 'jobs', job.id), {
          ...job,
          employerId: firebaseUser?.uid || 'sample-employer',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await writeAudit('seed_sample_jobs', 'jobs', 'batch', `Seeded ${SAMPLE_DEMO_JOBS.length} sample listings.`);
      setFeedback(`Loaded ${SAMPLE_DEMO_JOBS.length} clearly labelled sample job listings into Firestore.`);
      await loadAll();
      await onRefreshPublicJobs();
    } catch (err) {
      setError(extractSafeErrorMessage(err));
    }
  };

  const handleJobAction = async (job: JobRecord, updates: Partial<JobRecord>, auditAction: string) => {
    try {
      await updateDoc(doc(db, 'jobs', job.id), { ...updates, updatedAt: serverTimestamp() });
      await writeAudit(auditAction, 'jobs', job.id, job.title);
      setFeedback(`Updated "${job.title}".`);
      await loadAll();
      await onRefreshPublicJobs();
    } catch (err) {
      setError(extractSafeErrorMessage(err));
    }
  };

  const handleDeleteJob = async (job: JobRecord) => {
    try {
      await deleteDoc(doc(db, 'jobs', job.id));
      await writeAudit('delete_job', 'jobs', job.id, job.title);
      setFeedback(`Deleted "${job.title}".`);
      await loadAll();
      await onRefreshPublicJobs();
    } catch (err) {
      setError(extractSafeErrorMessage(err));
    }
  };

  const handleVerifyEmployer = async (emp: EmployerProfile, status: EmployerProfile['approvalStatus'], verified: boolean) => {
    try {
      await updateDoc(doc(db, 'employers', emp.uid), {
        approvalStatus: status,
        verified,
        updatedAt: serverTimestamp(),
      });
      await writeAudit(`employer_${status}`, 'employers', emp.uid, emp.companyName);
      setFeedback(`Employer "${emp.companyName}" updated to ${status}.`);
      await loadAll();
    } catch (err) {
      setError(extractSafeErrorMessage(err));
    }
  };

  const handleToggleUserStatus = async (u: UserRecord) => {
    const nextStatus = u.accountStatus === 'suspended' ? 'active' : 'suspended';
    try {
      await updateDoc(doc(db, 'users', u.uid), {
        accountStatus: nextStatus,
        updatedAt: serverTimestamp(),
      });
      await writeAudit(`user_${nextStatus}`, 'users', u.uid, u.email);
      setFeedback(`Account ${u.email} set to ${nextStatus}.`);
      await loadAll();
    } catch (err) {
      setError(extractSafeErrorMessage(err));
    }
  };

  const handleConfirmPayment = async (pay: PaymentRecord, nextStatus: PaymentRecord['status']) => {
    try {
      await updateDoc(doc(db, 'payments', pay.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      if (nextStatus === 'confirmed') {
        await updateDoc(doc(db, 'users', pay.userId), {
          paymentStatus: 'paid',
          updatedAt: serverTimestamp(),
        });
      }
      await writeAudit(`payment_${nextStatus}`, 'payments', pay.id, `${pay.reference} (${pay.userEmail})`);
      setFeedback(`Payment ${pay.reference} marked as ${nextStatus}.`);
      await loadAll();
    } catch (err) {
      setError(extractSafeErrorMessage(err));
    }
  };

  const handleReplyMessage = async (msg: MessageRecord, status: MessageRecord['status']) => {
    const replyText = replyDrafts[msg.id] ?? msg.adminReply ?? '';
    try {
      await updateDoc(doc(db, 'messages', msg.id), {
        read: true,
        status,
        adminReply: clampString(replyText, 2000),
        updatedAt: serverTimestamp(),
      });
      await writeAudit(`message_${status}`, 'messages', msg.id, msg.subject);
      setFeedback(`Message "${msg.subject}" updated.`);
      await loadAll();
    } catch (err) {
      setError(extractSafeErrorMessage(err));
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'platform_settings', 'global'), {
        id: 'global',
        heroHeading: clampString(settingsDraft.heroHeading, 120),
        heroSubheading: clampString(settingsDraft.heroSubheading, 280),
        feeEnabled: Boolean(settingsDraft.feeEnabled),
        feeAmountUsd: Number(settingsDraft.feeAmountUsd) || 0,
        feeExemptCountries: clampString(settingsDraft.feeExemptCountries || '', 500),
        contactEmail: clampString(settingsDraft.contactEmail, 160),
        contactPhone: clampString(settingsDraft.contactPhone || '', 40),
        faqsText: clampString(settingsDraft.faqsText || '', 3000),
        termsText: clampString(settingsDraft.termsText || '', 3000),
        privacyText: clampString(settingsDraft.privacyText || '', 3000),
        updatedAt: serverTimestamp(),
      });
      await writeAudit('update_settings', 'platform_settings', 'global', `Fee enabled: ${settingsDraft.feeEnabled}, USD: ${settingsDraft.feeAmountUsd}`);
      await refreshPlatformSettings();
      setFeedback('Platform settings and compliance rules saved.');
    } catch (err) {
      setError(extractSafeErrorMessage(err));
    }
  };

  const exportPaymentsCsv = () => {
    const header = 'Reference,User,Email,Country,USD,LocalAmount,Currency,Method,Status';
    const lines = payments.map((p) =>
      [p.reference, p.userName, p.userEmail, p.country, p.usdAmount, p.localAmount, p.currency, p.method, p.status]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `terralink-payments-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const seekers = users.filter((u) => u.role === 'job_seeker');
  const paidCount = payments.filter((p) => p.status === 'confirmed').length;
  const pendingPayCount = payments.filter((p) => p.status === 'pending').length;
  const totalRevenueUsd = payments.filter((p) => p.status === 'confirmed').reduce((acc, p) => acc + (p.usdAmount || 0), 0);

  const navItems: [AdminTab, string, React.ElementType][] = [
    ['overview', 'Overview', LayoutDashboard],
    ['seekers', 'Job Seekers', Users],
    ['employers', 'Employers', Building2],
    ['jobs', 'Job Listings', Briefcase],
    ['applications', 'Applications', FileCheck2],
    ['payments', 'Payments', CreditCard],
    ['messages', 'Messages', MessageSquare],
    ['visa', 'Visa Assistance', Plane],
    ['documents', 'Documents', FileCheck2],
    ['reports', 'Reports', BarChart3],
    ['settings', 'Settings', Settings],
  ];

  // suppress unused import warning
  void limit;

  return (
    <div className="min-h-screen bg-[#F7F5F5] flex flex-col lg:flex-row">
      {/* Admin Sidebar */}
      <aside className="lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-[#EBE2E2] shrink-0 flex flex-col">
        <div className="h-16 px-5 border-b border-[#EBE2E2] flex items-center justify-between">
          <span className="font-display text-base font-bold text-[#242124]">Terralink Admin</span>
          <button
            type="button"
            onClick={() => void logout()}
            aria-label="Sign out"
            className="lg:hidden text-[#777078] hover:text-[#242124] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto no-scrollbar flex-1">
          {navItems.map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                tab === key
                  ? 'bg-[#F1DCE8] text-[#A94F68]'
                  : 'text-[#554F56] hover:bg-[#F7F5F5]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="hidden lg:block p-4 border-t border-[#EBE2E2]">
          <button
            type="button"
            onClick={() => void logout()}
            className="w-full flex items-center justify-center gap-2 rounded-full border border-[#DDD4D4] py-2 text-xs font-semibold text-[#554F56] hover:bg-[#F7F5F5] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#242124] capitalize">{tab}</h1>
          <button
            type="button"
            onClick={() => void loadAll()}
            className="rounded-full bg-white border border-[#EBE2E2] px-4 py-2 text-xs font-semibold text-[#242124] hover:border-[#A94F68] cursor-pointer"
          >
            {loading ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </div>

        {feedback && <div className="bg-[#E9EED8] rounded-2xl px-4 py-3 text-sm text-[#354624]">{feedback}</div>}
        {error && <div className="bg-[#FDF2F4] border border-[#F0CCD6] rounded-2xl px-4 py-3 text-sm text-[#8D3E54]">{error}</div>}

        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Kpi label="Job Seekers" value={seekers.length} tint="bg-[#F1DCE8]" />
              <Kpi label="Employers" value={employers.length} tint="bg-[#DDE0F2]" />
              <Kpi label="Active Jobs" value={jobs.filter((j) => j.approvalStatus === 'approved').length} tint="bg-[#E9EED8]" />
              <Kpi label="Pending Approvals" value={jobs.filter((j) => j.approvalStatus === 'pending').length} tint="bg-[#ECE3DF]" />
              <Kpi label="Registered Users" value={users.length} tint="bg-white" />
              <Kpi label="Applications" value={applications.length} tint="bg-white" />
              <Kpi label="Paid Registrations" value={paidCount} tint="bg-white" />
              <Kpi label="Revenue (USD)" value={`$${totalRevenueUsd.toFixed(2)}`} tint="bg-white" />
            </div>

            <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display font-semibold text-[#242124]">Sample Demonstration Listings</h2>
                <p className="text-xs text-[#777078] mt-0.5">
                  Publish 6 clearly labelled sample jobs to Firestore so the public marketplace can be tested end-to-end.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleSeedSamples()}
                className="rounded-full bg-[#A94F68] text-white text-xs font-semibold px-5 py-2.5 whitespace-nowrap cursor-pointer"
              >
                Seed Sample Jobs
              </button>
            </div>

            <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-3">
              <h2 className="font-display text-lg font-semibold text-[#242124]">Recent Admin Activity</h2>
              {auditLogs.length === 0 ? (
                <p className="text-sm text-[#777078]">No audit activity logged yet.</p>
              ) : (
                <div className="divide-y divide-[#F2ECEB]">
                  {auditLogs.slice(0, 8).map((log) => (
                    <div key={log.id} className="py-2.5 flex items-center justify-between gap-4 text-xs">
                      <span className="font-medium text-[#242124]">{log.action} · {log.details || log.targetId}</span>
                      <span className="text-[#777078] shrink-0">{log.actorEmail}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'seekers' && (
          <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-4">
            <input
              type="text"
              placeholder="Search by country or name..."
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="w-full sm:w-72 h-10 rounded-full bg-[#F7F5F5] px-4 text-xs outline-none"
            />
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-[#EBE2E2] text-xs text-[#777078]">
                    <th className="py-2.5 pr-4">Candidate</th>
                    <th className="py-2.5 pr-4">Country</th>
                    <th className="py-2.5 pr-4">Payment</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2ECEB]">
                  {seekers
                    .filter((u) => {
                      const q = countryFilter.trim().toLowerCase();
                      return !q || (u.country || '').toLowerCase().includes(q) || u.fullName.toLowerCase().includes(q);
                    })
                    .map((u) => (
                      <tr key={u.uid}>
                        <td className="py-3 pr-4">
                          <p className="font-semibold text-[#242124]">{u.fullName}</p>
                          <p className="text-xs text-[#777078]">{u.email}</p>
                        </td>
                        <td className="py-3 pr-4 text-xs">{u.country || '—'}</td>
                        <td className="py-3 pr-4 text-xs capitalize font-semibold">{u.paymentStatus}</td>
                        <td className="py-3 pr-4 text-xs capitalize">{u.accountStatus}</td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => void handleToggleUserStatus(u)}
                            className="text-xs font-semibold text-[#A94F68] cursor-pointer"
                          >
                            {u.accountStatus === 'suspended' ? 'Restore' : 'Suspend'}
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'employers' && (
          <div className="space-y-3">
            {employers.length === 0 ? (
              <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-8 text-sm text-[#777078]">No employer profiles registered yet.</div>
            ) : (
              employers.map((emp) => (
                <article key={emp.uid} className="bg-white rounded-[22px] border border-[#EBE2E2] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#777078]">
                      {emp.country} · {emp.industry} · <strong className="capitalize">{emp.approvalStatus}</strong>
                    </p>
                    <h3 className="font-display font-semibold text-[#242124]">{emp.companyName}</h3>
                    <p className="text-xs text-[#554F56]">{emp.contactName} · {emp.contactEmail}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => void handleVerifyEmployer(emp, 'approved', true)} className="rounded-full bg-[#E9EED8] text-[#354624] text-xs font-semibold px-4 py-2 cursor-pointer">
                      Approve &amp; Verify
                    </button>
                    <button type="button" onClick={() => void handleVerifyEmployer(emp, 'suspended', false)} className="rounded-full border border-[#DDD4D4] text-[#8D3E54] text-xs font-semibold px-4 py-2 cursor-pointer">
                      Suspend
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {tab === 'jobs' && (
          <div className="space-y-3">
            {jobs.map((job) => (
              <article key={job.id} className="bg-white rounded-[22px] border border-[#EBE2E2] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#777078]">
                    {job.destinationCountry} · {job.companyName} · {job.isSample ? 'Sample' : 'Live'} · <strong className="capitalize text-[#A94F68]">{job.approvalStatus}</strong>
                  </p>
                  <h3 className="font-display font-semibold text-[#242124]">{job.title}</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {job.approvalStatus !== 'approved' && (
                    <button type="button" onClick={() => void handleJobAction(job, { approvalStatus: 'approved', verifiedEmployer: !job.isSample }, 'approve_job')} className="rounded-full bg-[#E9EED8] text-[#354624] text-xs font-semibold px-3.5 py-2 cursor-pointer">
                      Approve
                    </button>
                  )}
                  <button type="button" onClick={() => void handleJobAction(job, { featured: !job.featured }, 'toggle_featured')} className="rounded-full bg-[#F1DCE8] text-[#A94F68] text-xs font-semibold px-3.5 py-2 cursor-pointer">
                    {job.featured ? 'Unfeature' : 'Feature'}
                  </button>
                  <button type="button" onClick={() => void handleJobAction(job, { approvalStatus: 'closed' }, 'close_job')} className="rounded-full border border-[#DDD4D4] text-[#554F56] text-xs font-semibold px-3.5 py-2 cursor-pointer">
                    Close
                  </button>
                  <button type="button" onClick={() => void handleDeleteJob(job)} className="rounded-full border border-[#F0CCD6] text-[#8D3E54] text-xs font-semibold px-3.5 py-2 cursor-pointer">
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {tab === 'applications' && (
          <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#EBE2E2] text-xs text-[#777078]">
                  <th className="py-2 pr-4">Candidate</th>
                  <th className="py-2 pr-4">Job</th>
                  <th className="py-2 pr-4">Country</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECEB]">
                {applications.map((a) => (
                  <tr key={a.id}>
                    <td className="py-2.5 pr-4 font-medium">{a.seekerName}</td>
                    <td className="py-2.5 pr-4 text-xs">{a.jobTitle}</td>
                    <td className="py-2.5 pr-4 text-xs">{a.destinationCountry}</td>
                    <td className="py-2.5 text-xs capitalize font-semibold">{a.status.replace('_', ' ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'payments' && (
          <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <input
                type="text"
                placeholder="Search reference or email..."
                value={paySearch}
                onChange={(e) => setPaySearch(e.target.value)}
                className="w-full sm:w-72 h-10 rounded-full bg-[#F7F5F5] px-4 text-xs outline-none"
              />
              <button type="button" onClick={exportPaymentsCsv} className="inline-flex items-center gap-1.5 rounded-full bg-[#242124] text-white text-xs font-semibold px-4 py-2 cursor-pointer">
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-[#EBE2E2] text-xs text-[#777078]">
                    <th className="py-2.5 pr-4">Reference</th>
                    <th className="py-2.5 pr-4">User</th>
                    <th className="py-2.5 pr-4">Local Amount</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2ECEB]">
                  {payments
                    .filter((p) => {
                      const q = paySearch.trim().toLowerCase();
                      return !q || p.reference.toLowerCase().includes(q) || p.userEmail.toLowerCase().includes(q);
                    })
                    .map((p) => (
                      <tr key={p.id}>
                        <td className="py-3 pr-4 font-mono text-xs">{p.reference}</td>
                        <td className="py-3 pr-4 text-xs">
                          <div className="font-semibold text-[#242124]">{p.userName}</div>
                          <div className="text-[#777078]">{p.country} · {p.userEmail}</div>
                        </td>
                        <td className="py-3 pr-4 text-xs tabular-nums font-medium">{formatLocalCurrency(p.localAmount, p.currency)}</td>
                        <td className="py-3 pr-4 text-xs font-semibold capitalize">{p.status}</td>
                        <td className="py-3 text-right space-x-2 whitespace-nowrap">
                          {p.status !== 'confirmed' && (
                            <button type="button" onClick={() => void handleConfirmPayment(p, 'confirmed')} className="text-xs font-semibold text-[#354624] hover:underline cursor-pointer">
                              Confirm Paid
                            </button>
                          )}
                          {p.status === 'confirmed' && (
                            <button type="button" onClick={() => void handleConfirmPayment(p, 'refunded')} className="text-xs font-semibold text-[#8D3E54] hover:underline cursor-pointer">
                              Mark Refunded
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'messages' && (
          <div className="space-y-4">
            {messages.length === 0 ? (
              <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-8 text-sm text-[#777078]">Inbox is empty.</div>
            ) : (
              messages.map((m) => (
                <article key={m.id} className="bg-white rounded-[24px] border border-[#EBE2E2] p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs text-[#777078]">
                        {m.senderName} ({m.senderRole}) · {m.senderEmail} {m.senderPhone ? `· ${m.senderPhone}` : ''}
                      </p>
                      <h3 className="font-display font-semibold text-[#242124]">{m.subject}</h3>
                    </div>
                    <span className="text-xs font-semibold capitalize text-[#A94F68]">{m.status}</span>
                  </div>
                  <p className="text-sm text-[#4A454B]">{m.body}</p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      placeholder="Write a reply..."
                      value={replyDrafts[m.id] ?? m.adminReply ?? ''}
                      onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [m.id]: e.target.value }))}
                      className="flex-1 h-10 rounded-xl bg-[#F7F5F5] px-3 text-xs outline-none"
                    />
                    <button type="button" onClick={() => void handleReplyMessage(m, 'replied')} className="rounded-full bg-[#A94F68] text-white text-xs font-semibold px-4 py-2 cursor-pointer">
                      Reply
                    </button>
                    <button type="button" onClick={() => void handleReplyMessage(m, 'resolved')} className="rounded-full bg-[#E9EED8] text-[#354624] text-xs font-semibold px-4 py-2 cursor-pointer">
                      Resolve
                    </button>
                    <button type="button" onClick={() => void handleReplyMessage(m, 'archived')} className="rounded-full border border-[#DDD4D4] text-[#777078] text-xs font-semibold px-4 py-2 cursor-pointer">
                      Archive
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {tab === 'visa' && <VisaServicesView />}

        {tab === 'documents' && (
          <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#EBE2E2] text-xs text-[#777078]">
                  <th className="py-2 pr-4">Candidate</th>
                  <th className="py-2 pr-4">Type</th>
                  <th className="py-2 pr-4">File</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECEB]">
                {documents.map((d) => (
                  <tr key={d.id}>
                    <td className="py-2.5 pr-4 font-medium">{d.ownerName}</td>
                    <td className="py-2.5 pr-4 text-xs uppercase">{d.docType}</td>
                    <td className="py-2.5 pr-4 text-xs">{d.fileName}</td>
                    <td className="py-2.5 text-xs capitalize">{d.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'reports' && (
          <div className="grid sm:grid-cols-3 gap-4">
            <Kpi label="Confirmed Payments" value={paidCount} tint="bg-[#E9EED8]" />
            <Kpi label="Pending Payments" value={pendingPayCount} tint="bg-[#ECE3DF]" />
            <Kpi label="Total Confirmed Revenue" value={`$${totalRevenueUsd.toFixed(2)} USD`} tint="bg-[#F1DCE8]" />
          </div>
        )}

        {tab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-xl font-bold text-[#242124]">Platform Content &amp; Fee Compliance</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#242124]">Homepage heading</label>
                <input
                  type="text"
                  value={settingsDraft.heroHeading}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, heroHeading: e.target.value })}
                  className={sInput}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#242124]">Contact email</label>
                <input
                  type="email"
                  value={settingsDraft.contactEmail}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, contactEmail: e.target.value })}
                  className={sInput}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#242124]">Homepage subheading</label>
              <input
                type="text"
                value={settingsDraft.heroSubheading}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, heroSubheading: e.target.value })}
                className={sInput}
              />
            </div>

            <div className="rounded-2xl bg-[#F7F5F5] p-5 space-y-4">
              <label className="flex items-center gap-2.5 text-sm font-semibold text-[#242124] cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsDraft.feeEnabled}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, feeEnabled: e.target.checked })}
                  className="accent-[#A94F68]"
                />
                Require agency registration fee before job applications
              </label>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#242124]">Fee amount (USD)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="0.5"
                    value={settingsDraft.feeAmountUsd}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, feeAmountUsd: Number(e.target.value) })}
                    className="w-full h-11 rounded-2xl bg-white px-4 text-sm tabular-nums outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#242124]">Fee-exempt countries (comma-separated)</label>
                  <input
                    type="text"
                    placeholder="e.g., Zimbabwe, South Africa"
                    value={settingsDraft.feeExemptCountries || ''}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, feeExemptCountries: e.target.value })}
                    className="w-full h-11 rounded-2xl bg-white px-4 text-sm outline-none"
                  />
                </div>
              </div>
            </div>

            <button type="submit" className="rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-sm px-7 py-3 cursor-pointer">
              Save Settings
            </button>
          </form>
        )}
      </main>
    </div>
  );
}

const sInput = 'w-full h-11 rounded-2xl bg-[#F7F5F5] px-4 text-sm text-[#242124] outline-none focus:border-[#A94F68] border border-transparent';

function Kpi({ label, value, tint }: { label: string; value: number | string; tint: string }) {
  return (
    <div className={`${tint} rounded-[22px] border border-[#EBE2E2] p-5 space-y-1`}>
      <p className="text-xs font-semibold text-[#777078]">{label}</p>
      <p className="font-display text-2xl sm:text-3xl font-bold text-[#242124] tabular-nums">{value}</p>
    </div>
  );
}
