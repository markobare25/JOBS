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
  Briefcase,
  CheckCircle2,
  CreditCard,
  FileText,
  Globe2,
  GraduationCap,
  Home,
  LogOut,
  Plane,
  Search,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import {
  AGENCY_FEE_USD,
  ApplicationRecord,
  CompanyDirectoryRecord,
  formatApplicationStatus,
  getFirstName,
  JobRecord,
  NotificationRecord,
  OFFICIAL_SCHOLARSHIP_PORTALS,
  SavedOpportunityRecord,
  ScholarshipRecord,
} from '../types';
import { useAuth } from '../context/AuthContext';
import { db, extractSafeErrorMessage, handleFirestoreError, OperationType } from '../lib/firebase';
import { notifyTelegramApplicant } from '../lib/api';
import { assignUniqueFeaturedImages } from '../lib/featuredImages';
import { filterAndSortJobs, getPopularJobPriority } from '../lib/jobDatabase';
import { clampString, makeUniqueId } from '../lib/validation';
import { OpportunityHub } from './OpportunityHub';
import { JobCard } from './JobCard';
import { JobDetailModal } from './JobDetailModal';
import { ScholarshipDetailModal } from './ScholarshipDetailModal';
import { SeekerProfileForm } from './SeekerProfileForm';
import { PaymentScreen } from './PaymentScreen';
import { VisaServicesView } from './VisaServicesView';
import { ScholarshipsView } from './ScholarshipsView';
import { ContactTerralinkCard } from './ContactTerralinkCard';

export const PENDING_APPLY_JOB_KEY = 'terralink_pending_apply_job_id';
export const PENDING_APPLY_SCHOLARSHIP_KEY = 'terralink_pending_apply_scholarship_id';

type SeekerTab =
  | 'home'
  | 'jobs'
  | 'scholarships'
  | 'saved'
  | 'applications'
  | 'profile'
  | 'payment'
  | 'visa'
  | 'notifications';

type AppTrackingFilter =
  | 'all'
  | 'submitted'
  | 'pending'
  | 'under_review'
  | 'shortlisted'
  | 'rejected'
  | 'saved';

interface SeekerDashboardProps {
  allJobs: JobRecord[];
  allSeedCompanies?: CompanyDirectoryRecord[];
  jobsLoading?: boolean;
  scholarships?: ScholarshipRecord[];
  companies?: CompanyDirectoryRecord[];
  onRefreshJobs?: () => Promise<void>;
}

export function SeekerDashboard({
  allJobs,
  allSeedCompanies = [],
  jobsLoading = false,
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
  const [pendingJob, setPendingJob] = useState<JobRecord | null>(null);
  const [selectedScholarship, setSelectedScholarship] = useState<ScholarshipRecord | null>(null);
  const [pendingScholarship, setPendingScholarship] = useState<ScholarshipRecord | null>(null);
  const [paymentContextJob, setPaymentContextJob] = useState<string | undefined>(undefined);
  const [dashboardSearch, setDashboardSearch] = useState('');
  const [jobsInitialQuery, setJobsInitialQuery] = useState('');
  const [appFilter, setAppFilter] = useState<AppTrackingFilter>('all');

  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [savedItems, setSavedItems] = useState<SavedOpportunityRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [verificationMsg, setVerificationMsg] = useState('');
  const [feedback, setFeedback] = useState('');
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const profileCompleted = Boolean(userRecord?.profileCompleted || isDemoMode);

  const feeUsd = platformSettings.feeAmountUsd ?? AGENCY_FEE_USD;
  // Strict agency gate: matches firestore.rules (premium paid/exempt members only)
  const canApply =
    userRecord?.paymentStatus === 'paid' ||
    userRecord?.paymentStatus === 'exempt' ||
    !platformSettings.feeEnabled;

  const firstName = getFirstName(userRecord?.fullName, 'Candidate');

  const homeSearchResults = useMemo(() => {
    if (!dashboardSearch.trim()) return [];
    return filterAndSortJobs(allJobs, { q: dashboardSearch, sort: 'newest' });
  }, [allJobs, dashboardSearch]);

  const allScholarships = useMemo(() => {
    const byId = new Map<string, ScholarshipRecord>();
    for (const s of scholarships) {
      if (s.active !== false) byId.set(s.id, s);
    }
    for (const p of OFFICIAL_SCHOLARSHIP_PORTALS) {
      if (!byId.has(p.id)) byId.set(p.id, p);
    }
    return Array.from(byId.values());
  }, [scholarships]);

  // Resume a pending job or scholarship application after login/signup redirect
  useEffect(() => {
    let storedJobId = '';
    let storedSchId = '';
    try {
      storedJobId = window.sessionStorage.getItem(PENDING_APPLY_JOB_KEY) || '';
      storedSchId = window.sessionStorage.getItem(PENDING_APPLY_SCHOLARSHIP_KEY) || '';
    } catch {
      storedJobId = '';
      storedSchId = '';
    }

    if (storedJobId && allJobs.length > 0) {
      const match = allJobs.find((j) => j.id === storedJobId);
      if (match) {
        try {
          window.sessionStorage.removeItem(PENDING_APPLY_JOB_KEY);
        } catch {
          // Ignore storage errors
        }
        setPendingJob(match);
        setPendingScholarship(null);
        if (!canApply) {
          setPaymentContextJob(match.title);
          setFeedback(`Pay the one-time agency fee to become a premium member and apply for "${match.title}".`);
          setTab('payment');
          return;
        }
        if (!profileCompleted) {
          setFeedback(`Complete your profile to continue applying for "${match.title}".`);
          setTab('profile');
          return;
        }
        setSelectedJob(match);
      }
      return;
    }

    if (storedSchId && allScholarships.length > 0) {
      const match = allScholarships.find((s) => s.id === storedSchId);
      if (match) {
        try {
          window.sessionStorage.removeItem(PENDING_APPLY_SCHOLARSHIP_KEY);
        } catch {
          // Ignore storage errors
        }
        setPendingScholarship(match);
        setPendingJob(null);
        if (!canApply) {
          setPaymentContextJob(match.title);
          setFeedback(`Pay the one-time agency fee to become a premium member and apply for "${match.title}".`);
          setTab('payment');
          return;
        }
        if (!profileCompleted) {
          setFeedback(`Complete your profile to continue applying for "${match.title}".`);
          setTab('profile');
          return;
        }
        setSelectedScholarship(match);
      }
    }
  }, [allJobs, allScholarships, profileCompleted, canApply]);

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
                body: 'You are previewing Terralink Careers as Maxx Roy. Profile saves and job applications stay in this demo session.',
                type: 'account',
                read: false,
              },
            ]
      );
      return;
    }
    if (!firebaseUser) return;
    try {
      const [appSnap, notifSnap, savedSnap] = await Promise.all([
        getDocs(query(collection(db, 'applications'), where('seekerId', '==', firebaseUser.uid), limit(50))),
        getDocs(query(collection(db, 'notifications'), where('userId', '==', firebaseUser.uid), limit(30))),
        getDocs(query(collection(db, 'saved_opportunities'), where('ownerId', '==', firebaseUser.uid), limit(60))),
      ]);
      setApplications(appSnap.docs.map((d) => d.data() as ApplicationRecord));
      setNotifications(notifSnap.docs.map((d) => d.data() as NotificationRecord));
      setSavedItems(savedSnap.docs.map((d) => d.data() as SavedOpportunityRecord));
    } catch (err) {
      console.error('Error loading seeker workspace data:', err);
    }
  };

  useEffect(() => {
    void loadMyData();
  }, [firebaseUser?.uid, isDemoMode]); // eslint-disable-line react-hooks/exhaustive-deps

  const topOpportunities = useMemo(() => {
    const sorted = allJobs.slice().sort((a, b) => {
      const score = (j: JobRecord) =>
        getPopularJobPriority(j) +
        (seekerProfile && j.category === seekerProfile.jobCategory ? 12 : 0) +
        (seekerProfile && j.destinationCountry === seekerProfile.preferredDestination ? 8 : 0);
      return score(b) - score(a);
    });
    return assignUniqueFeaturedImages(sorted, 4);
  }, [allJobs, seekerProfile]);

  const appliedJobIds = useMemo(() => {
    return new Set(applications.map((a) => a.jobId));
  }, [applications]);

  const savedIds = useMemo(() => new Set(savedItems.map((s) => s.opportunityId)), [savedItems]);
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const combinedApplications = useMemo(() => {
    return applications.map((app) => ({
      id: app.id,
      jobId: app.jobId,
      jobTitle: app.jobTitle,
      companyName: app.companyName,
      destinationCountry: app.destinationCountry,
      applicationType: app.applicationType || 'job',
      status: app.status,
      statusLabel: formatApplicationStatus(app.status),
      sourceName: app.sourceName || (app.applicationType === 'scholarship' ? 'Terralink Scholarship Desk' : 'Terralink Careers'),
      interviewDate: app.interviewDate,
      interviewNotes: app.interviewNotes,
      employerNotes: app.employerNotes,
    }));
  }, [applications]);

  const trackingCounts = useMemo(() => {
    const submitted = combinedApplications.filter((a) => a.status === 'submitted').length;
    const pending = combinedApplications.filter((a) => a.status === 'submitted').length;
    const underReview = combinedApplications.filter((a) => a.status === 'under_review').length;
    const shortlisted = combinedApplications.filter(
      (a) =>
        a.status === 'shortlisted' ||
        a.status === 'interview_scheduled' ||
        a.status === 'offer_extended'
    ).length;
    const rejected = combinedApplications.filter((a) => a.status === 'rejected').length;
    return {
      all: combinedApplications.length,
      submitted,
      pending,
      underReview,
      shortlisted,
      rejected,
      saved: savedItems.length,
    };
  }, [combinedApplications, savedItems.length]);

  const filteredApplications = useMemo(() => {
    if (appFilter === 'all') return combinedApplications;
    if (appFilter === 'submitted' || appFilter === 'pending') {
      return combinedApplications.filter((a) => a.status === 'submitted');
    }
    if (appFilter === 'under_review') {
      return combinedApplications.filter((a) => a.status === 'under_review');
    }
    if (appFilter === 'shortlisted') {
      return combinedApplications.filter(
        (a) =>
          a.status === 'shortlisted' ||
          a.status === 'interview_scheduled' ||
          a.status === 'offer_extended'
      );
    }
    if (appFilter === 'rejected') {
      return combinedApplications.filter((a) => a.status === 'rejected');
    }
    return [];
  }, [combinedApplications, appFilter]);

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
      setFeedback(`Saved "${item.title}" to your saved jobs.`);
      return;
    }

    try {
      await setDoc(doc(db, 'saved_opportunities', savedId), {
        ...newRecord,
        createdAt: serverTimestamp(),
      });
      setSavedItems((prev) => [newRecord, ...prev]);
      setFeedback(`Saved "${item.title}" to your saved jobs.`);
    } catch (err) {
      setFeedback(extractSafeErrorMessage(err));
    }
  };

  // Strict agency APPLY NOW handler: unpaid users go straight to agency fee payment
  const handleApplyClick = (job: JobRecord) => {
    setPendingJob(job);
    setPendingScholarship(null);
    if (!canApply) {
      setPaymentContextJob(job.title);
      setSelectedJob(null);
      setFeedback(`Pay the one-time agency fee to become a premium member and apply for "${job.title}".`);
      setTab('payment');
      return;
    }
    if (!profileCompleted) {
      setSelectedJob(null);
      setFeedback(`Complete your profile before applying for "${job.title}".`);
      setTab('profile');
      return;
    }
    setSelectedJob(job);
  };

  const handleScholarshipApplyClick = (sch: ScholarshipRecord) => {
    setPendingScholarship(sch);
    setPendingJob(null);
    if (!canApply) {
      setPaymentContextJob(sch.title);
      setSelectedScholarship(null);
      setFeedback(`Pay the one-time agency fee to become a premium member and apply for "${sch.title}".`);
      setTab('payment');
      return;
    }
    if (!profileCompleted) {
      setSelectedScholarship(null);
      setFeedback(`Complete your profile before applying for "${sch.title}".`);
      setTab('profile');
      return;
    }
    setSelectedScholarship(sch);
  };

  const handleApply = async (job: JobRecord, coverNote: string) => {
    if (!userRecord) return;
    if (!canApply) {
      setPendingJob(job);
      setPaymentContextJob(job.title);
      setSelectedJob(null);
      setTab('payment');
      return;
    }
    const targetEmployerId = !job.isExternal && !job.isSample && job.employerId ? job.employerId : 'terralink-agency';
    if (isDemoMode) {
      const demoApp: ApplicationRecord = {
        id: makeUniqueId('demo-app'),
        jobId: job.id,
        jobTitle: clampString(job.title, 140),
        companyName: clampString(job.companyName, 140),
        destinationCountry: clampString(job.destinationCountry, 80),
        employerId: targetEmployerId,
        seekerId: userRecord.uid,
        seekerName: clampString(seekerProfile?.fullName || userRecord.fullName, 120),
        seekerEmail: clampString(userRecord.email, 160),
        seekerCountry: clampString(seekerProfile?.countryOfResidence || userRecord.country || '', 80),
        seekerJobTitle: clampString(seekerProfile?.preferredJobTitle || '', 120),
        yearsExperience: clampString(seekerProfile?.yearsExperience || '', 30),
        coverNote: clampString(coverNote, 1500),
        applicationType: 'job',
        sourceName: 'Terralink Careers',
        status: 'submitted',
      };
      setApplications((prev) => [demoApp, ...prev]);
      setPendingJob(null);
      setSelectedJob(null);
      setFeedback(`Application submitted for ${job.title}.`);
      setAppFilter('all');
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
        employerId: targetEmployerId,
        seekerId: firebaseUser.uid,
        seekerName: clampString(seekerProfile?.fullName || userRecord.fullName, 120),
        seekerEmail: clampString(userRecord.email, 160),
        seekerCountry: clampString(seekerProfile?.countryOfResidence || userRecord.country || '', 80),
        seekerJobTitle: clampString(seekerProfile?.preferredJobTitle || '', 120),
        yearsExperience: clampString(seekerProfile?.yearsExperience || '', 30),
        cvFileName: clampString(seekerProfile?.cvFileName || '', 200),
        cvUrl: clampString(seekerProfile?.cvUrl || '', 600),
        coverNote: clampString(coverNote, 1500),
        applicationType: 'job',
        sourceName: clampString(job.sourceName || 'Terralink Careers', 120),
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
      setPendingJob(null);
      setSelectedJob(null);
      setFeedback(`Application submitted for ${job.title}. Our agency team will process it.`);
      setAppFilter('all');
      setTab('applications');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `applications/${appId}`);
      } catch (wrapped) {
        throw new Error(extractSafeErrorMessage(wrapped));
      }
    }
  };

  const handleApplyScholarship = async (sch: ScholarshipRecord, coverNote: string) => {
    if (!userRecord) return;
    if (!canApply) {
      setPendingScholarship(sch);
      setPaymentContextJob(sch.title);
      setSelectedScholarship(null);
      setTab('payment');
      return;
    }
    if (isDemoMode) {
      const demoApp: ApplicationRecord = {
        id: makeUniqueId('demo-sch'),
        jobId: sch.id,
        jobTitle: clampString(sch.title, 140),
        companyName: clampString(sch.provider, 140),
        destinationCountry: clampString(sch.country, 80),
        employerId: 'terralink-agency',
        seekerId: userRecord.uid,
        seekerName: clampString(seekerProfile?.fullName || userRecord.fullName, 120),
        seekerEmail: clampString(userRecord.email, 160),
        seekerCountry: clampString(seekerProfile?.countryOfResidence || userRecord.country || '', 80),
        coverNote: clampString(coverNote, 1500),
        applicationType: 'scholarship',
        sourceName: 'Terralink Scholarship Desk',
        status: 'submitted',
      };
      setApplications((prev) => [demoApp, ...prev]);
      setPendingScholarship(null);
      setSelectedScholarship(null);
      setFeedback(`Scholarship application submitted for ${sch.title}.`);
      setAppFilter('all');
      setTab('applications');
      return;
    }
    if (!firebaseUser) return;
    if (!emailVerified) {
      throw new Error('Please verify your email address before submitting scholarship applications.');
    }
    const appId = makeUniqueId('app');
    try {
      await setDoc(doc(db, 'applications', appId), {
        id: appId,
        jobId: sch.id,
        jobTitle: clampString(sch.title, 140),
        companyName: clampString(sch.provider, 140),
        destinationCountry: clampString(sch.country, 80),
        employerId: 'terralink-agency',
        seekerId: firebaseUser.uid,
        seekerName: clampString(seekerProfile?.fullName || userRecord.fullName, 120),
        seekerEmail: clampString(userRecord.email, 160),
        seekerCountry: clampString(seekerProfile?.countryOfResidence || userRecord.country || '', 80),
        seekerJobTitle: clampString(seekerProfile?.preferredJobTitle || '', 120),
        yearsExperience: clampString(seekerProfile?.yearsExperience || '', 30),
        cvFileName: clampString(seekerProfile?.cvFileName || '', 200),
        cvUrl: clampString(seekerProfile?.cvUrl || '', 600),
        coverNote: clampString(coverNote, 1500),
        applicationType: 'scholarship',
        sourceName: 'Terralink Scholarship Desk',
        status: 'submitted',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      void notifyTelegramApplicant({
        eventType: 'application_received',
        applicantId: firebaseUser.uid,
        fullName: clampString(seekerProfile?.fullName || userRecord.fullName, 120),
        companyName: clampString(sch.provider, 140),
        country: clampString(sch.country, 80),
        phone: clampString(seekerProfile?.phone || '', 30),
        email: clampString(userRecord.email, 160),
        jobId: sch.id,
        jobTitle: clampString(`[SCHOLARSHIP] ${sch.title}`, 140),
        privacyConsent: true,
        dedupeKey: `application_received:${appId}`,
      });
      await loadMyData();
      setPendingScholarship(null);
      setSelectedScholarship(null);
      setFeedback(`Scholarship application submitted for ${sch.title}. Our agency team will process it.`);
      setAppFilter('all');
      setTab('applications');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `applications/${appId}`);
      } catch (wrapped) {
        throw new Error(extractSafeErrorMessage(wrapped));
      }
    }
  };

  const handleProfileSaved = () => {
    void refreshUserState();
    if (pendingScholarship) {
      if (!canApply) {
        setPaymentContextJob(pendingScholarship.title);
        setFeedback(`Profile saved. Pay the agency fee to continue applying for "${pendingScholarship.title}".`);
        setTab('payment');
        return;
      }
      setFeedback(`Profile saved. Continue submitting your scholarship application for "${pendingScholarship.title}".`);
      setSelectedScholarship(pendingScholarship);
      setTab('scholarships');
      return;
    }
    if (pendingJob) {
      if (!canApply) {
        setPaymentContextJob(pendingJob.title);
        setFeedback(`Profile saved. Pay the agency fee to continue applying for "${pendingJob.title}".`);
        setTab('payment');
        return;
      }
      setFeedback(`Profile saved. Continue submitting your application for "${pendingJob.title}".`);
      setSelectedJob(pendingJob);
      setTab('jobs');
      return;
    }
    if (!canApply) {
      setTab('payment');
    } else {
      setFeedback('Profile saved. You can now apply for open opportunities.');
      setTab('jobs');
    }
  };

  const handleConfirmLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
      setConfirmLogoutOpen(false);
    }
  };

  const openContactSection = () => {
    setTab('profile');
    setTimeout(() => {
      document.getElementById('contact-terralink')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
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
                ['jobs', 'Jobs'],
                ['scholarships', 'Scholarships'],
                ['visa', 'Visa'],
                ['applications', 'Applications'],
                ['saved', `Saved (${savedItems.length})`],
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
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setJobsInitialQuery(dashboardSearch.trim());
                  setTab('jobs');
                }}
                className="w-full lg:w-[26rem] bg-white rounded-full pl-5 pr-2 py-2 shadow-sm flex items-center gap-2"
              >
                <Search className="w-4 h-4 text-[#A94F68] shrink-0" />
                <input
                  type="search"
                  value={dashboardSearch}
                  onChange={(e) => setDashboardSearch(e.target.value)}
                  placeholder={`Search ${allJobs.length > 0 ? allJobs.length.toLocaleString() : 'available'} jobs...`}
                  className="flex-1 min-w-0 bg-transparent text-sm text-[#242124] placeholder:text-[#777078] outline-none"
                />
                {dashboardSearch && (
                  <button
                    type="button"
                    onClick={() => setDashboardSearch('')}
                    aria-label="Clear search"
                    className="w-7 h-7 rounded-full flex items-center justify-center text-[#777078] hover:text-[#242124] cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="submit"
                  className="h-9 px-4 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white text-xs font-semibold whitespace-nowrap cursor-pointer shrink-0"
                >
                  Search
                </button>
              </form>
            </section>

            {dashboardSearch.trim().length > 0 && (
              <section className="bg-white rounded-[24px] border border-[#EBE2E2] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm text-[#5E575D]">
                    <span className="font-bold text-[#242124] tabular-nums">
                      {homeSearchResults.length.toLocaleString()}
                    </span>{' '}
                    matching {homeSearchResults.length === 1 ? 'job' : 'jobs'} for &ldquo;{dashboardSearch.trim()}&rdquo;
                  </p>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setDashboardSearch('')}
                      className="text-xs font-semibold text-[#777078] hover:text-[#242124] cursor-pointer"
                    >
                      Clear
                    </button>
                    {homeSearchResults.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setJobsInitialQuery(dashboardSearch.trim());
                          setTab('jobs');
                        }}
                        className="text-xs font-semibold text-[#A94F68] hover:text-[#8D3E54] cursor-pointer"
                      >
                        View all results &gt;
                      </button>
                    )}
                  </div>
                </div>
                {homeSearchResults.length === 0 ? (
                  <p className="text-sm text-[#777078] py-4 text-center">
                    No matching jobs found. Try a different keyword.
                  </p>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {homeSearchResults.slice(0, 8).map((job) => (
                      <JobCard
                        key={`dash-search-${job.id}`}
                        job={job}
                        onOpen={setSelectedJob}
                        isSaved={savedIds.has(job.id)}
                        onToggleSave={(j) =>
                          void handleToggleSave({
                            opportunityId: j.id,
                            opportunityType: 'job',
                            title: j.title,
                            organization: j.companyName,
                            country: j.destinationCountry,
                            sourceName: j.sourceName,
                          })
                        }
                        compact
                      />
                    ))}
                  </div>
                )}
              </section>
            )}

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
                subtitle={`${combinedApplications.length} submitted`}
                tint="bg-[#DDE0F2]"
                icon={<FileText className="w-5 h-5 text-[#3E456B]" />}
                onClick={() => {
                  setAppFilter('all');
                  setTab('applications');
                }}
              />
              <QuickTile
                title="Open Jobs"
                subtitle={
                  allJobs.length > 0 ? `${allJobs.length.toLocaleString()} live roles` : 'Browse all open roles'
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
                {topOpportunities.map((item) => (
                  <JobCard
                    key={`top-${item.job.id}-${item.imageId}`}
                    job={item.job}
                    onOpen={setSelectedJob}
                    onApplyClick={handleApplyClick}
                    isSaved={savedIds.has(item.job.id)}
                    onToggleSave={(j) =>
                      void handleToggleSave({
                        opportunityId: j.id,
                        opportunityType: 'job',
                        title: j.title,
                        organization: j.companyName,
                        country: j.destinationCountry,
                        sourceName: j.sourceName,
                      })
                    }
                    compact
                    showImage
                    featuredImageUrl={item.imageUrl}
                    featuredImageAlt={item.imageAlt}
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
                  <p className="text-xs text-[#554F56]">
                    Review our 8-step international employment roadmap and fee transparency disclosures.
                  </p>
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
            allJobs={allJobs}
            allSeedCompanies={allSeedCompanies}
            firestoreScholarships={scholarships}
            firestoreCompanies={companies}
            jobsLoading={jobsLoading}
            initialQuery={jobsInitialQuery}
            recommendedCategory={seekerProfile?.jobCategory}
            recommendedCountry={seekerProfile?.preferredDestination}
            savedIds={savedIds}
            reporterId={firebaseUser?.uid || userRecord?.uid}
            reporterEmail={userRecord?.email}
            onSelectJob={setSelectedJob}
            onSelectScholarship={handleScholarshipApplyClick}
            onApplyJob={handleApplyClick}
            onToggleSave={(item) => void handleToggleSave(item)}
          />
        )}

        {tab === 'scholarships' && (
          <ScholarshipsView
            scholarships={scholarships}
            savedIds={savedIds}
            appliedIds={appliedJobIds}
            onApplyScholarship={handleScholarshipApplyClick}
            onToggleSave={(item) => void handleToggleSave(item)}
          />
        )}

        {tab === 'saved' && (
          <section className="space-y-5">
            <h2 className="font-display text-2xl font-bold text-[#242124]">Saved Jobs &amp; Opportunities</h2>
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
                  Explore Open Jobs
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
                      <button
                        type="button"
                        onClick={() => {
                          if (item.opportunityType === 'scholarship') {
                            const sch = allScholarships.find((s) => s.id === item.opportunityId);
                            if (sch) setSelectedScholarship(sch);
                            else setTab('scholarships');
                            return;
                          }
                          const match = allJobs.find((j) => j.id === item.opportunityId);
                          if (match) setSelectedJob(match);
                          else setTab('jobs');
                        }}
                        className="flex-1 h-9 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white text-xs font-semibold cursor-pointer"
                      >
                        View &amp; Apply
                      </button>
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
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#242124]">My Applications</h2>
                <p className="text-sm text-[#777078]">
                  Track submitted, pending, reviewed, shortlisted, rejected, and saved jobs.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTab('jobs')}
                className="rounded-full bg-[#A94F68] text-white font-semibold text-xs px-5 py-2.5 cursor-pointer self-start sm:self-auto"
              >
                Browse Open Jobs
              </button>
            </div>

            {/* Application Tracking Summary Tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {(
                [
                  ['submitted', 'Submitted', trackingCounts.submitted, 'bg-[#DDE0F2] text-[#2A3154]'],
                  ['pending', 'Pending', trackingCounts.pending, 'bg-[#ECE3DF] text-[#5C4146]'],
                  ['under_review', 'Under review', trackingCounts.underReview, 'bg-[#F1DCE8] text-[#7B3548]'],
                  ['shortlisted', 'Shortlisted', trackingCounts.shortlisted, 'bg-[#E9EED8] text-[#354624]'],
                  ['rejected', 'Rejected', trackingCounts.rejected, 'bg-[#FDF2F4] text-[#8D3E54]'],
                  ['saved', 'Saved jobs', trackingCounts.saved, 'bg-white border border-[#EBE2E2] text-[#242124]'],
                ] as [AppTrackingFilter, string, number, string][]
              ).map(([key, label, count, tone]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setAppFilter(appFilter === key ? 'all' : key)}
                  className={`${tone} rounded-[20px] p-4 text-left transition-all cursor-pointer ${
                    appFilter === key ? 'ring-2 ring-[#A94F68]' : 'hover:opacity-90'
                  }`}
                >
                  <p className="font-display text-2xl font-bold tabular-nums">{count}</p>
                  <p className="text-xs font-semibold mt-0.5">{label}</p>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['all', `All (${trackingCounts.all})`],
                  ['submitted', `Submitted (${trackingCounts.submitted})`],
                  ['pending', `Pending (${trackingCounts.pending})`],
                  ['under_review', `Under review (${trackingCounts.underReview})`],
                  ['shortlisted', `Shortlisted (${trackingCounts.shortlisted})`],
                  ['rejected', `Rejected (${trackingCounts.rejected})`],
                  ['saved', `Saved jobs (${trackingCounts.saved})`],
                ] as [AppTrackingFilter, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setAppFilter(key)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer ${
                    appFilter === key
                      ? 'bg-[#242124] text-white'
                      : 'bg-white border border-[#EBE2E2] text-[#5E575D] hover:text-[#242124]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {appFilter === 'saved' ? (
              savedItems.length === 0 ? (
                <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-10 text-center space-y-3">
                  <p className="font-display text-lg font-semibold text-[#242124]">No saved jobs yet</p>
                  <button
                    type="button"
                    onClick={() => setTab('jobs')}
                    className="rounded-full bg-[#A94F68] text-white font-semibold text-sm px-6 py-3 cursor-pointer"
                  >
                    Explore Open Jobs
                  </button>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {savedItems.map((item) => (
                    <article
                      key={item.id}
                      className="bg-white rounded-[24px] border border-[#EBE2E2] p-5 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#A94F68]">
                          {item.opportunityType} · {item.country}
                        </p>
                        <h3 className="font-display text-base font-bold text-[#242124]">{item.title}</h3>
                        <p className="text-sm text-[#554F56]">{item.organization}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const match = allJobs.find((j) => j.id === item.opportunityId);
                          if (match) setSelectedJob(match);
                          else setTab('jobs');
                        }}
                        className="h-9 rounded-full bg-[#F7F5F5] hover:bg-[#EBE2E2] text-[#242124] text-xs font-semibold cursor-pointer"
                      >
                        View Details
                      </button>
                    </article>
                  ))}
                </div>
              )
            ) : filteredApplications.length === 0 ? (
              <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-10 text-center space-y-3">
                <p className="font-display text-lg font-semibold text-[#242124]">
                  {combinedApplications.length === 0 ? 'No applications yet' : 'No applications match this status'}
                </p>
                <p className="text-sm text-[#777078]">
                  Browse international opportunities and apply once your profile and eligible registration access are active.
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
                {filteredApplications.map((app) => (
                  <article
                    key={app.id}
                    className="bg-white rounded-[24px] border border-[#EBE2E2] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="text-xs text-[#777078]">
                        <span className="font-semibold text-[#A94F68] capitalize">{app.applicationType}</span>
                        <span aria-hidden="true"> · </span>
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
                      {app.interviewNotes && <p className="text-xs text-[#554F56]">Details: {app.interviewNotes}</p>}
                      {app.employerNotes && <p className="text-xs text-[#554F56]">Note: {app.employerNotes}</p>}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#242124] bg-[#F7F5F5] px-4 py-2 rounded-full whitespace-nowrap">
                        <CheckCircle2 className="w-4 h-4 text-[#A94F68]" />
                        {app.statusLabel}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === 'profile' && (
          <div className="space-y-6">
            <SeekerProfileForm pendingJobTitle={pendingJob?.title} onSubmitted={handleProfileSaved} />

            <div id="contact-terralink">
              <ContactTerralinkCard />
            </div>

            <section className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-bold text-[#242124]">Account Session</h3>
                <p className="text-sm text-[#777078]">
                  Sign out of your Terralink Careers account on this device.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConfirmLogoutOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FDF2F4] hover:bg-[#F9DCE2] border border-[#EBCAD3] text-[#8D3E54] font-bold text-sm px-7 py-3 cursor-pointer transition-colors"
              >
                <LogOut className="w-4 h-4" />
                LOG OUT
              </button>
            </section>
          </div>
        )}

        {tab === 'payment' && (
          <PaymentScreen
            contextJobTitle={paymentContextJob || pendingJob?.title}
            onContactSupport={openContactSection}
            onContinueToApplication={
              pendingJob
                ? () => {
                    setSelectedJob(pendingJob);
                    setTab('jobs');
                  }
                : undefined
            }
          />
        )}

        {tab === 'visa' && <VisaServicesView />}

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
      </main>

      {/* Mobile Bottom Navigation Bar: Home, Jobs, Scholarships, Visa, Profile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EBE2E2] grid grid-cols-5 h-16 pb-safe">
        {(
          [
            ['home', 'Home', Home],
            ['jobs', 'Jobs', Search],
            ['scholarships', 'Scholarships', GraduationCap],
            ['visa', 'Visa', Globe2],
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

      {/* Logout Confirmation Modal (iframe-safe, no window.confirm) */}
      {confirmLogoutOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-[28px] border border-[#EBE2E2] max-w-sm w-full p-6 space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-[#FDF2F4] text-[#A94F68] flex items-center justify-center">
              <LogOut className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-display text-xl font-bold text-[#242124]">Log out of Terralink?</h3>
              <p className="text-sm text-[#5E575D]">
                You will be signed out of your account and returned to the homepage. Your saved jobs and applications remain safely stored.
              </p>
            </div>
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                disabled={loggingOut}
                onClick={() => setConfirmLogoutOpen(false)}
                className="flex-1 h-11 rounded-full border border-[#EBE2E2] hover:bg-[#F7F5F5] text-[#242124] font-semibold text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={loggingOut}
                onClick={() => void handleConfirmLogout()}
                className="flex-1 h-11 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-sm cursor-pointer disabled:opacity-60"
              >
                {loggingOut ? 'Logging out...' : 'Confirm Log Out'}
              </button>
            </div>
          </div>
        </div>
      )}

      <JobDetailModal
        job={selectedJob}
        canApply={canApply}
        isSignedIn={Boolean(firebaseUser || isDemoMode)}
        profileCompleted={profileCompleted}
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
            sourceName: job.sourceName,
          })
        }
        onClose={() => setSelectedJob(null)}
        onApply={handleApply}
        onRedirectToProfile={(job) => {
          setPendingJob(job);
          setSelectedJob(null);
          setTab('profile');
        }}
        onRedirectToPayment={(job) => {
          setPendingJob(job);
          setPendingScholarship(null);
          setPaymentContextJob(job.title);
          setSelectedJob(null);
          setTab('payment');
        }}
        onRedirectToAuth={() => {}}
      />
      <ScholarshipDetailModal
        scholarship={selectedScholarship}
        canApply={canApply}
        isSignedIn={Boolean(firebaseUser || isDemoMode)}
        profileCompleted={profileCompleted}
        alreadyApplied={Boolean(selectedScholarship && appliedJobIds.has(selectedScholarship.id))}
        isSaved={Boolean(selectedScholarship && savedIds.has(selectedScholarship.id))}
        onToggleSave={(sch) =>
          void handleToggleSave({
            opportunityId: sch.id,
            opportunityType: 'scholarship',
            title: sch.title,
            organization: sch.provider,
            country: sch.country,
            sourceName: sch.sourceName,
          })
        }
        onClose={() => setSelectedScholarship(null)}
        onApply={handleApplyScholarship}
        onRedirectToProfile={(sch) => {
          setPendingScholarship(sch);
          setSelectedScholarship(null);
          setTab('profile');
        }}
        onRedirectToPayment={(sch) => {
          setPendingScholarship(sch);
          setPendingJob(null);
          setPaymentContextJob(sch.title);
          setSelectedScholarship(null);
          setTab('payment');
        }}
        onRedirectToAuth={() => {}}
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
