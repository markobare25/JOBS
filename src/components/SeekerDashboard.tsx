import React, { useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AlertCircle,
  Bell,
  Bookmark,
  Briefcase,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  FileText,
  Home,
  LogOut,
  MessageSquare,
  Plane,
  Search,
  Send,
  Trash2,
  UserRound,
} from 'lucide-react';
import {
  AGENCY_FEE_USD,
  ApplicationRecord,
  CompanyDirectoryRecord,
  formatApplicationStatus,
  getFirstName,
  JobRecord,
  MessageRecord,
  NotificationRecord,
  SavedOpportunityRecord,
  ScholarshipRecord,
} from '../types';
import { useAuth } from '../context/AuthContext';
import { db, extractSafeErrorMessage, handleFirestoreError, OperationType } from '../lib/firebase';
import { notifyTelegramApplicant } from '../lib/api';
import { clampString, isSafeHttpUrl, makeUniqueId } from '../lib/validation';
import { OpportunityHub } from './OpportunityHub';
import { JobCard } from './JobCard';
import { JobDetailModal } from './JobDetailModal';
import { ReportListingModal } from './ReportListingModal';
import { SeekerProfileForm } from './SeekerProfileForm';
import { PaymentScreen } from './PaymentScreen';
import { VisaServicesView } from './VisaServicesView';

type SeekerTab = 'home' | 'jobs' | 'saved' | 'applications' | 'messages' | 'profile' | 'payment' | 'visa' | 'notifications';

interface SeekerDashboardProps {
  jobs: JobRecord[];
  topJobs?: JobRecord[];
  liveJobCount?: number;
  scholarships?: ScholarshipRecord[];
  companies?: CompanyDirectoryRecord[];
  onRefreshJobs: () => Promise<void>;
}

export function SeekerDashboard({
  jobs,
  topJobs = [],
  liveJobCount,
  scholarships = [],
  companies = [],
}: SeekerDashboardProps) {
  const {
    firebaseUser,
    isDemoMode,
    userRecord,
    seekerProfile,
    platformSettings,
    emailVerified,
    logout,
    resendVerification,
    refreshUserState,
  } = useAuth();

  const [tab, setTab] = useState<SeekerTab>('home');
  const [selectedJob, setSelectedJob] = useState<JobRecord | null>(null);
  const [paymentContextJob, setPaymentContextJob] = useState<string | undefined>(undefined);
  const [reportTarget, setReportTarget] = useState<{ id: string; title: string; sourceName?: string } | null>(null);

  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [savedItems, setSavedItems] = useState<SavedOpportunityRecord[]>([]);
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [verificationMsg, setVerificationMsg] = useState('');

  // Support message composer
  const [subject, setSubject] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [feedback, setFeedback] = useState('');

  const feeUsd = platformSettings.feeAmountUsd ?? AGENCY_FEE_USD;
  const exemptList = (platformSettings.feeExemptCountries || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const isCountryExempt = Boolean(userRecord?.country && exemptList.includes(userRecord.country.toLowerCase()));
  const canApply =
    userRecord?.paymentStatus === 'paid' ||
    userRecord?.paymentStatus === 'exempt' ||
    !platformSettings.feeEnabled ||
    isCountryExempt;

  const firstName = getFirstName(userRecord?.fullName, 'Candidate');

  const loadMyData = async () => {
    if (isDemoMode) {
      setNotifications((prev) =>
        prev.length > 0
          ? prev
          : [
              {
                id: 'demo-welcome-notif',
                userId: userRecord?.uid || 'demo-seeker-001',
                title: 'Demo Job Seeker Mode Active',
                body: 'You are previewing Terralink Careers as Maxx Roy. Profile saves, job applications, and messages stay in this demo session.',
                type: 'account',
                read: false,
              },
            ]
      );
      return;
    }
    if (!firebaseUser) return;
    try {
      const [appSnap, sentSnap, recvSnap, notifSnap, savedSnap] = await Promise.all([
        getDocs(query(collection(db, 'applications'), where('seekerId', '==', firebaseUser.uid), limit(50))),
        getDocs(query(collection(db, 'messages'), where('senderId', '==', firebaseUser.uid), limit(50))),
        getDocs(query(collection(db, 'messages'), where('recipientId', '==', firebaseUser.uid), limit(50))),
        getDocs(query(collection(db, 'notifications'), where('userId', '==', firebaseUser.uid), limit(30))),
        getDocs(query(collection(db, 'saved_opportunities'), where('ownerId', '==', firebaseUser.uid), limit(60))),
      ]);
      setApplications(appSnap.docs.map((d) => d.data() as ApplicationRecord));
      const allMsgs = [
        ...sentSnap.docs.map((d) => d.data() as MessageRecord),
        ...recvSnap.docs.map((d) => d.data() as MessageRecord),
      ];
      setMessages(Array.from(new Map(allMsgs.map((m) => [m.id, m])).values()));
      setNotifications(notifSnap.docs.map((d) => d.data() as NotificationRecord));
      setSavedItems(savedSnap.docs.map((d) => d.data() as SavedOpportunityRecord));
    } catch (err) {
      console.error('Error loading seeker workspace data:', err);
    }
  };

  useEffect(() => {
    void loadMyData();
  }, [firebaseUser?.uid, isDemoMode]); // eslint-disable-line react-hooks/exhaustive-deps

  const recommendedJobs = useMemo(() => {
    const employerPosted = jobs.filter((j) => !j.isSample);
    const pool = [...employerPosted, ...topJobs];
    const source = pool.length > 0 ? pool : jobs;
    if (!seekerProfile) return source.slice(0, 4);
    const matching = source.filter(
      (j) =>
        j.category === seekerProfile.jobCategory ||
        j.destinationCountry === seekerProfile.preferredDestination
    );
    return (matching.length > 0 ? matching : source).slice(0, 4);
  }, [jobs, topJobs, seekerProfile]);

  const appliedJobIds = useMemo(() => new Set(applications.map((a) => a.jobId)), [applications]);
  const savedIds = useMemo(() => new Set(savedItems.map((s) => s.opportunityId)), [savedItems]);
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const handleToggleSave = async (item: {
    opportunityId: string;
    opportunityType: 'job' | 'scholarship' | 'internship' | 'company';
    title: string;
    organization: string;
    country: string;
    url?: string;
    sourceName?: string;
  }) => {
    const existing = savedItems.find((s) => s.opportunityId === item.opportunityId);
    if (existing) {
      if (isDemoMode || !firebaseUser) {
        setSavedItems((prev) => prev.filter((s) => s.opportunityId !== item.opportunityId));
        setFeedback(`Removed "${item.title}" from saved opportunities.`);
        return;
      }
      try {
        await deleteDoc(doc(db, 'saved_opportunities', existing.id));
        setSavedItems((prev) => prev.filter((s) => s.id !== existing.id));
        setFeedback(`Removed "${item.title}" from saved opportunities.`);
      } catch (err) {
        setFeedback(extractSafeErrorMessage(err));
      }
      return;
    }

    const savedId = makeUniqueId('saved');
    const newRecord: SavedOpportunityRecord = {
      id: savedId,
      ownerId: firebaseUser?.uid || userRecord?.uid || 'demo-seeker-001',
      opportunityId: clampString(item.opportunityId, 160),
      opportunityType: item.opportunityType,
      title: clampString(item.title, 180),
      organization: clampString(item.organization, 140),
      country: clampString(item.country, 80),
      url: clampString(item.url || '', 600),
      sourceName: clampString(item.sourceName || '', 80),
    };

    if (isDemoMode || !firebaseUser) {
      setSavedItems((prev) => [newRecord, ...prev]);
      setFeedback(`Saved "${item.title}" to your favourites.`);
      return;
    }

    try {
      await setDoc(doc(db, 'saved_opportunities', savedId), {
        ...newRecord,
        createdAt: serverTimestamp(),
      });
      setSavedItems((prev) => [newRecord, ...prev]);
      setFeedback(`Saved "${item.title}" to your favourites.`);
    } catch (err) {
      setFeedback(extractSafeErrorMessage(err));
    }
  };

  const handleApplyClick = (job: JobRecord) => {
    if (!canApply && !isDemoMode && !job.isSample) {
      setPaymentContextJob(job.title);
      setTab('payment');
      return;
    }
    setSelectedJob(job);
  };

  const handleApply = async (job: JobRecord, coverNote: string) => {
    if (!userRecord) return;
    if (isDemoMode) {
      const demoApp: ApplicationRecord = {
        id: makeUniqueId('demo-app'),
        jobId: job.id,
        jobTitle: clampString(job.title, 140),
        companyName: clampString(job.companyName, 140),
        destinationCountry: clampString(job.destinationCountry, 80),
        employerId: job.employerId,
        seekerId: userRecord.uid,
        seekerName: clampString(seekerProfile?.fullName || userRecord.fullName, 120),
        seekerEmail: clampString(userRecord.email, 160),
        seekerCountry: clampString(seekerProfile?.countryOfResidence || userRecord.country || 'Kenya', 80),
        seekerJobTitle: clampString(seekerProfile?.preferredJobTitle || '', 120),
        yearsExperience: clampString(seekerProfile?.yearsExperience || '', 30),
        coverNote: clampString(coverNote, 1500),
        status: 'submitted',
      };
      setApplications((prev) => [demoApp, ...prev]);
      setSelectedJob(null);
      setFeedback(`Demo application submitted for ${job.title}.`);
      setTab('applications');
      return;
    }
    if (!firebaseUser) return;
    if (!emailVerified) {
      throw new Error('Please verify your email address before submitting job applications.');
    }
    const appId = makeUniqueId('app');
    try {
      await setDoc(doc(db, 'applications', appId), {
        id: appId,
        jobId: job.id,
        jobTitle: clampString(job.title, 140),
        companyName: clampString(job.companyName, 140),
        destinationCountry: clampString(job.destinationCountry, 80),
        employerId: job.employerId,
        seekerId: firebaseUser.uid,
        seekerName: clampString(seekerProfile?.fullName || userRecord.fullName, 120),
        seekerEmail: clampString(userRecord.email, 160),
        seekerCountry: clampString(seekerProfile?.countryOfResidence || userRecord.country || 'Kenya', 80),
        seekerJobTitle: clampString(seekerProfile?.preferredJobTitle || '', 120),
        yearsExperience: clampString(seekerProfile?.yearsExperience || '', 30),
        cvFileName: clampString(seekerProfile?.cvFileName || '', 200),
        cvUrl: clampString(seekerProfile?.cvUrl || '', 600),
        coverNote: clampString(coverNote, 1500),
        status: 'submitted',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      void notifyTelegramApplicant({
        eventType: 'application_received',
        applicantId: firebaseUser.uid,
        fullName: clampString(seekerProfile?.fullName || userRecord.fullName, 120),
        companyName: clampString(job.companyName, 140),
        country: clampString(job.destinationCountry, 80),
        phone: clampString(seekerProfile?.phone || '', 30),
        email: clampString(userRecord.email, 160),
        jobId: job.id,
        jobTitle: clampString(job.title, 140),
        privacyConsent: true,
        dedupeKey: `application_received:${appId}`,
      });
      await loadMyData();
      setSelectedJob(null);
      setFeedback(`Application submitted for ${job.title}.`);
      setTab('applications');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `applications/${appId}`);
      } catch (wrapped) {
        throw new Error(extractSafeErrorMessage(wrapped));
      }
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userRecord || !subject.trim() || !msgBody.trim()) return;
    if (isDemoMode) {
      const demoMsg: MessageRecord = {
        id: makeUniqueId('demo-msg'),
        senderId: userRecord.uid,
        senderName: clampString(userRecord.fullName, 120),
        senderEmail: clampString(userRecord.email, 160),
        senderPhone: clampString(
          `${userRecord.phoneCode || userRecord.callingCode || ''} ${userRecord.phoneNumber || userRecord.phone || ''}`.trim(),
          30
        ),
        senderRole: 'job_seeker',
        recipientId: 'admin',
        subject: clampString(subject, 180),
        body: clampString(msgBody, 3000),
        read: false,
        status: 'open',
      };
      setMessages((prev) => [demoMsg, ...prev]);
      setSubject('');
      setMsgBody('');
      setFeedback('Demo message added to your preview conversation list.');
      return;
    }
    if (!firebaseUser) return;
    setSendingMsg(true);
    setFeedback('');
    const msgId = makeUniqueId('msg');
    try {
      await setDoc(doc(db, 'messages', msgId), {
        id: msgId,
        senderId: firebaseUser.uid,
        senderName: clampString(userRecord.fullName, 120),
        senderEmail: clampString(userRecord.email, 160),
        senderPhone: clampString(
          `${userRecord.phoneCode || userRecord.callingCode || ''} ${userRecord.phoneNumber || userRecord.phone || ''}`.trim(),
          30
        ),
        senderRole: 'job_seeker',
        recipientId: 'admin',
        subject: clampString(subject, 180),
        body: clampString(msgBody, 3000),
        read: false,
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubject('');
      setMsgBody('');
      setFeedback('Message sent to Terralink Careers support.');
      await loadMyData();
    } catch (err) {
      setFeedback(extractSafeErrorMessage(err));
    } finally {
      setSendingMsg(false);
    }
  };

  const markNotificationRead = async (notif: NotificationRecord) => {
    if (notif.read) return;
    if (isDemoMode) {
      setNotifications((prev) => prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n)));
      return;
    }
    try {
      await updateDoc(doc(db, 'notifications', notif.id), { read: true });
      setNotifications((prev) => prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n)));
    } catch {
      // Non-fatal
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F5F5] pb-24 md:pb-12">
      {/* Desktop Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EBE2E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => setTab('home')}
            className="font-display text-lg font-bold text-[#242124] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Terralink Careers
          </button>

          <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-[#777078]">
            {(
              [
                ['home', 'Home'],
                ['jobs', 'Explore'],
                ['saved', `Saved (${savedItems.length})`],
                ['applications', 'Applications'],
                ['visa', 'Visa Guide'],
                ['messages', 'Messages'],
              ] as [SeekerTab, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  tab === key ? 'text-[#A94F68] font-semibold' : 'hover:text-[#242124]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {isDemoMode && (
              <span className="hidden lg:inline-flex items-center rounded-full bg-[#F1DCE8] text-[#A94F68] font-semibold text-xs px-3 py-1.5">
                Demo Mode
              </span>
            )}
            <button
              type="button"
              onClick={() => setTab('notifications')}
              aria-label="Notifications"
              className="relative w-10 h-10 rounded-full bg-[#F7F5F5] hover:bg-[#EBE2E2] flex items-center justify-center text-[#242124] cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifs > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full bg-[#A94F68] text-white text-[10px] font-bold flex items-center justify-center px-1 tabular-nums">
                  {unreadNotifs}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setTab('profile')}
              className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#F1DCE8] text-[#A94F68] font-semibold text-xs px-4 py-2 cursor-pointer whitespace-nowrap"
            >
              <UserRound className="w-3.5 h-3.5" />
              Profile
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              aria-label="Log out"
              className="w-10 h-10 rounded-full border border-[#EBE2E2] hover:bg-[#FCF9FA] flex items-center justify-center text-[#777078] hover:text-[#242124] cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Email verification notice */}
        {!emailVerified && (
          <div className="bg-[#FDF2F4] border border-[#F0CCD6] rounded-[22px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-[#8D3E54]">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Verify your email address</p>
                <p className="text-xs opacity-90">
                  {verificationMsg || 'Click the verification link sent to your email before submitting job applications.'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={async () => {
                  await resendVerification();
                  setVerificationMsg('Verification email resent. Check your inbox and click Refresh.');
                }}
                className="rounded-full bg-white border border-[#D9BFC2] px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Resend link
              </button>
              <button
                type="button"
                onClick={() => void refreshUserState()}
                className="rounded-full bg-[#A94F68] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                I've Verified
              </button>
            </div>
          </div>
        )}

        {feedback && (
          <div className="bg-[#E9EED8] rounded-2xl px-4 py-3 text-sm text-[#354624] flex items-center justify-between gap-3">
            <span>{feedback}</span>
            <button type="button" onClick={() => setFeedback('')} className="text-xs font-bold cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {tab === 'home' && (
          <div className="space-y-8">
            {/* Screenshot-inspired welcome blush hero card */}
            <section className="bg-[#EBE2E2] rounded-[28px] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-[#A94F68]">
                  {userRecord?.country || 'International'}
                  <span aria-hidden="true"> · </span>
                  Job Seeker Dashboard
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#242124]">
                  Hello, {firstName}
                </h1>
                <p className="text-base text-[#5E575D]">Find your next opportunity.</p>
              </div>
              <button
                type="button"
                onClick={() => setTab('jobs')}
                className="w-full lg:w-96 bg-white rounded-full px-5 py-3.5 shadow-sm flex items-center justify-between gap-3 text-sm text-[#777078] hover:shadow-md transition-all cursor-pointer"
              >
                <span className="inline-flex items-center gap-2.5 truncate">
                  <Search className="w-4 h-4 text-[#A94F68]" />
                  Search available jobs...
                </span>
                <span className="w-9 h-9 rounded-full bg-[#A94F68] text-white flex items-center justify-center shrink-0">
                  <Briefcase className="w-4 h-4" />
                </span>
              </button>
            </section>

            {/* Quick action cards */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <QuickTile
                title="My Profile"
                subtitle={userRecord?.profileCompleted ? 'Completed' : 'Finish profile'}
                tint="bg-[#F1DCE8]"
                icon={<UserRound className="w-5 h-5 text-[#A94F68]" />}
                onClick={() => setTab('profile')}
              />
              <QuickTile
                title="Payment Status"
                subtitle={canApply ? 'Access active' : `USD ${feeUsd} fee pending`}
                tint="bg-[#E9EED8]"
                icon={<CreditCard className="w-5 h-5 text-[#354624]" />}
                onClick={() => setTab('payment')}
              />
              <QuickTile
                title="My Applications"
                subtitle={`${applications.length} submitted`}
                tint="bg-[#DDE0F2]"
                icon={<FileText className="w-5 h-5 text-[#3E456B]" />}
                onClick={() => setTab('applications')}
              />
              <QuickTile
                title="Open Jobs"
                subtitle={
                  liveJobCount && liveJobCount > 0
                    ? `${liveJobCount.toLocaleString()} live roles`
                    : 'Browse all open roles'
                }
                tint="bg-[#ECE3DF]"
                icon={<Briefcase className="w-5 h-5 text-[#7B4B55]" />}
                onClick={() => setTab('jobs')}
              />
            </section>

            {/* Top opportunities */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-[#242124]">Top opportunities</h2>
                <button
                  type="button"
                  onClick={() => setTab('jobs')}
                  className="text-sm font-semibold text-[#A94F68] cursor-pointer"
                >
                  Explore All &gt;
                </button>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {recommendedJobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    onOpen={setSelectedJob}
                    onApplyClick={handleApplyClick}
                    isSaved={savedIds.has(job.id)}
                    onToggleSave={(j) =>
                      void handleToggleSave({
                        opportunityId: j.id,
                        opportunityType: 'job',
                        title: j.title,
                        organization: j.companyName,
                        country: j.destinationCountry,
                        url: j.sourceUrl,
                        sourceName: j.sourceName,
                      })
                    }
                    compact
                  />
                ))}
              </div>
            </section>

            <div className="bg-[#ECE3DF] rounded-[24px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white text-[#A94F68] flex items-center justify-center shrink-0">
                  <Plane className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-display font-semibold text-sm text-[#242124]">Visa &amp; Relocation Guidance</p>
                  <p className="text-xs text-[#554F56]">Review our 8-step international employment roadmap and fee transparency disclosures.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTab('visa')}
                className="rounded-full bg-[#242124] text-white text-xs font-semibold px-5 py-2.5 whitespace-nowrap cursor-pointer"
              >
                Open Visa Guide
              </button>
            </div>
          </div>
        )}

        {tab === 'jobs' && (
          <OpportunityHub
            firestoreJobs={jobs}
            firestoreScholarships={scholarships}
            firestoreCompanies={companies}
            savedIds={savedIds}
            reporterId={firebaseUser?.uid || userRecord?.uid}
            reporterEmail={userRecord?.email}
            onSelectJob={setSelectedJob}
            onApplyJob={handleApplyClick}
            onToggleSave={(item) => void handleToggleSave(item)}
          />
        )}

        {tab === 'saved' && (
          <section className="space-y-5">
            <h2 className="font-display text-2xl font-bold text-[#242124]">Saved Opportunities</h2>
            {savedItems.length === 0 ? (
              <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-10 text-center space-y-3">
                <p className="font-display text-lg font-semibold text-[#242124]">No saved opportunities yet</p>
                <p className="text-sm text-[#777078]">
                  Tap the bookmark icon on any job, scholarship, internship, or company to keep it here.
                </p>
                <button
                  type="button"
                  onClick={() => setTab('jobs')}
                  className="rounded-full bg-[#A94F68] text-white font-semibold text-sm px-6 py-3 cursor-pointer"
                >
                  Explore Opportunities
                </button>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {savedItems.map((item) => (
                  <article
                    key={item.id}
                    className="bg-white rounded-[24px] border border-[#EBE2E2] p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-[#A94F68]">
                        {item.opportunityType} · {item.country}
                      </p>
                      <h3 className="font-display text-base font-bold text-[#242124] leading-snug">{item.title}</h3>
                      <p className="text-sm text-[#554F56]">{item.organization}</p>
                      {item.sourceName && <p className="text-xs text-[#8E868C]">Source: {item.sourceName}</p>}
                    </div>
                    <div className="pt-3 border-t border-[#F0EAE9] flex items-center justify-between gap-2">
                      {item.url && isSafeHttpUrl(item.url) ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 h-9 rounded-full bg-[#A94F68] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                        >
                          Open Link <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            const match = jobs.find((j) => j.id === item.opportunityId);
                            if (match) setSelectedJob(match);
                            else setTab('jobs');
                          }}
                          className="flex-1 h-9 rounded-full bg-[#F7F5F5] text-[#242124] text-xs font-semibold cursor-pointer"
                        >
                          View Details
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          void handleToggleSave({
                            opportunityId: item.opportunityId,
                            opportunityType: item.opportunityType,
                            title: item.title,
                            organization: item.organization,
                            country: item.country,
                            url: item.url,
                            sourceName: item.sourceName,
                          })
                        }
                        aria-label="Remove saved item"
                        className="w-9 h-9 rounded-full hover:bg-[#FDF2F4] text-[#8E868C] hover:text-[#A94F68] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === 'applications' && (
          <section className="space-y-5">
            <h2 className="font-display text-2xl font-bold text-[#242124]">My Applications</h2>
            {applications.length === 0 ? (
              <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-10 text-center space-y-3">
                <p className="font-display text-lg font-semibold text-[#242124]">No applications yet</p>
                <p className="text-sm text-[#777078]">
                  Browse international opportunities and apply once your registration access is active.
                </p>
                <button
                  type="button"
                  onClick={() => setTab('jobs')}
                  className="rounded-full bg-[#A94F68] text-white font-semibold text-sm px-6 py-3 cursor-pointer"
                >
                  Browse Available Jobs
                </button>
              </div>
            ) : (
              <div className="grid gap-4">
                {applications.map((app) => (
                  <article
                    key={app.id}
                    className="bg-white rounded-[24px] border border-[#EBE2E2] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="text-xs text-[#777078]">
                        {app.destinationCountry}
                        <span aria-hidden="true"> · </span>
                        {app.companyName}
                      </p>
                      <h3 className="font-display text-lg font-semibold text-[#242124]">{app.jobTitle}</h3>
                      {app.interviewDate && (
                        <p className="text-xs font-medium text-[#A94F68]">
                          Interview scheduled: {app.interviewDate}
                        </p>
                      )}
                      {app.interviewNotes && (
                        <p className="text-xs text-[#554F56]">Details: {app.interviewNotes}</p>
                      )}
                      {app.employerNotes && (
                        <p className="text-xs text-[#554F56]">Note: {app.employerNotes}</p>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#242124] bg-[#F7F5F5] px-4 py-2 rounded-full whitespace-nowrap shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-[#A94F68]" />
                      {formatApplicationStatus(app.status)}
                    </span>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === 'profile' && <SeekerProfileForm onSubmitted={() => setTab('payment')} />}

        {tab === 'payment' && (
          <PaymentScreen
            contextJobTitle={paymentContextJob}
            onContactSupport={() => setTab('messages')}
          />
        )}

        {tab === 'visa' && <VisaServicesView onOpenSupport={() => setTab('messages')} />}

        {tab === 'notifications' && (
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#242124]">Notifications</h2>
            {notifications.length === 0 ? (
              <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-8 text-center text-sm text-[#777078]">
                No notifications yet.
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => void markNotificationRead(n)}
                    className={`w-full text-left rounded-[22px] border p-5 transition-colors cursor-pointer ${
                      n.read ? 'bg-white border-[#EBE2E2]' : 'bg-[#FCF4F6] border-[#E8C8D2]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-display font-semibold text-sm text-[#242124]">{n.title}</p>
                      {!n.read && <span className="text-xs font-semibold text-[#A94F68]">Unread</span>}
                    </div>
                    <p className="text-sm text-[#554F56] mt-1">{n.body}</p>
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === 'messages' && (
          <section className="grid lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSendMessage}
              className="lg:col-span-5 bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-4"
            >
              <h2 className="font-display text-xl font-bold text-[#242124]">Help &amp; Support</h2>
              <p className="text-xs text-[#777078]">
                Contact Terralink Careers regarding your profile, applications, visa guidance, or payments.
              </p>
              <input
                type="text"
                required
                maxLength={180}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject (e.g., Payment verification question)"
                className="w-full h-11 rounded-2xl bg-[#F7F5F5] px-4 text-sm outline-none focus:border-[#A94F68] border border-transparent"
              />
              <textarea
                rows={4}
                required
                maxLength={3000}
                value={msgBody}
                onChange={(e) => setMsgBody(e.target.value)}
                placeholder="Write your message..."
                className="w-full rounded-2xl bg-[#F7F5F5] p-4 text-sm outline-none focus:border-[#A94F68] border border-transparent"
              />
              <button
                type="submit"
                disabled={sendingMsg}
                className="w-full h-11 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {sendingMsg ? 'Sending...' : 'Send Message'}
              </button>
            </form>

            <div className="lg:col-span-7 bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-4">
              <h3 className="font-display text-lg font-semibold text-[#242124]">My Conversations</h3>
              {messages.length === 0 ? (
                <p className="text-sm text-[#777078]">No messages sent yet.</p>
              ) : (
                <div className="space-y-3">
                  {messages.map((m) => {
                    const isIncoming = m.recipientId === (firebaseUser?.uid || userRecord?.uid);
                    return (
                      <div key={m.id} className={`rounded-2xl p-4 space-y-2 ${isIncoming ? 'bg-[#FCF4F6] border border-[#E8C8D2]' : 'bg-[#F7F5F5]'}`}>
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold text-sm text-[#242124]">{m.subject}</p>
                          <span className="text-xs font-medium text-[#A94F68] capitalize">
                            {isIncoming ? `From ${m.senderName}` : m.status}
                          </span>
                        </div>
                        <p className="text-sm text-[#554F56]">{m.body}</p>
                        {m.adminReply && (
                          <div className="rounded-xl bg-white p-3 text-xs text-[#242124] border border-[#EBE2E2]">
                            <p className="font-semibold text-[#A94F68] mb-0.5">Reply</p>
                            <p>{m.adminReply}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* Mobile Bottom Navigation Bar matching reference screenshot */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EBE2E2] grid grid-cols-5 h-16 pb-safe">
        {(
          [
            ['home', 'Home', Home],
            ['jobs', 'Jobs', Search],
            ['applications', 'Applications', FileText],
            ['messages', 'Messages', MessageSquare],
            ['profile', 'Profile', UserRound],
          ] as [SeekerTab, string, React.ElementType][]
        ).map(([key, label, Icon]) => {
          const active = tab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                active ? 'text-[#A94F68]' : 'text-[#242124]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold tracking-tight">{label}</span>
            </button>
          );
        })}
      </nav>

      <JobDetailModal
        job={selectedJob}
        canApply={canApply || isDemoMode}
        isSignedIn={Boolean(firebaseUser || isDemoMode)}
        alreadyApplied={Boolean(selectedJob && appliedJobIds.has(selectedJob.id))}
        isEmployerOrAdmin={false}
        isSaved={Boolean(selectedJob && savedIds.has(selectedJob.id))}
        onToggleSave={(job) =>
          void handleToggleSave({
            opportunityId: job.id,
            opportunityType: 'job',
            title: job.title,
            organization: job.companyName,
            country: job.destinationCountry,
            url: job.sourceUrl,
            sourceName: job.sourceName,
          })
        }
        onReport={(job) => {
          setReportTarget({ id: job.id, title: job.title, sourceName: job.sourceName || 'Employer Posted' });
        }}
        onClose={() => setSelectedJob(null)}
        onApply={handleApply}
        onRedirectToPayment={(job) => {
          setPaymentContextJob(job.title);
          setSelectedJob(null);
          setTab('payment');
        }}
        onRedirectToAuth={() => {}}
      />
      <ReportListingModal
        open={Boolean(reportTarget)}
        opportunityId={reportTarget?.id || ''}
        opportunityTitle={reportTarget?.title || ''}
        sourceName={reportTarget?.sourceName}
        reporterId={firebaseUser?.uid || userRecord?.uid}
        reporterEmail={userRecord?.email}
        onClose={() => setReportTarget(null)}
      />
    </div>
  );
}

function QuickTile({
  title,
  subtitle,
  tint,
  icon,
  onClick,
}: {
  title: string;
  subtitle: string;
  tint: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${tint} rounded-[22px] p-5 text-left flex flex-col justify-between gap-4 hover:shadow-md transition-all cursor-pointer`}
    >
      <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center shadow-sm">
        {icon}
      </div>
      <div>
        <p className="font-display text-sm sm:text-base font-semibold text-[#242124]">{title}</p>
        <p className="text-xs text-[#5E575D] mt-0.5 tabular-nums">{subtitle}</p>
      </div>
    </button>
  );
}
