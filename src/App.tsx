import { onAuthStateChanged, onIdTokenChanged, type User } from 'firebase/auth';
import {
  ArrowLeftRight,
  Bell,
  Bookmark,
  Briefcase,
  Building2,
  Globe,
  GraduationCap,
  Home,
  LogOut,
  Menu,
  MessageCircle,
  Search,
  Share2,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { APP_CONSTANTS } from './data/constants';
import {
  buildHomepageSections,
  computeDatabaseStats,
  filterAndSortJobs,
  mergeJobDatabases,
} from './data/jobFormatting';
import {
  awaitPendingRegistration,
  isRegistrationInProgress,
  isSessionValid,
  logoutUser,
} from './lib/authService';
import { buildWhatsAppUrl, shareApp } from './lib/externalActions';
import { auth, testConnection } from './lib/firebase';
import {
  closeEmployerJob,
  createEmployerJob,
  deleteJobAlert,
  ensureUserAccount,
  observeAllEmployerJobsForAdmin,
  observeAllEmployerSubmissions,
  observeApplications,
  observeApprovedJobs,
  observeEmployerJobs,
  observeEmployerProfile,
  observeJobAlerts,
  observeSavedOpportunities,
  observeSeekerProfile,
  observeUserAccount,
  reviewEmployerJobListing,
  reviewEmployerSubmission,
  saveJobAlert,
  saveSeekerProfile,
  submitApplication,
  submitEmployerForReview,
  submitHiringEnquiry,
  submitListingReport,
  toggleSavedOpportunity,
} from './lib/firestoreRepository';
import { loadSeedDataset } from './lib/seedRepository';
import { AccountScreen } from './screens/AccountScreen';
import { OpportunityHubScreen } from './screens/OpportunityHubScreen';
import { ScholarshipsScreen } from './screens/ScholarshipsScreen';
import {
  AuthPromptSheet,
  HiringEnquirySheet,
  JobDetailSheet,
  ReportListingDialog,
  ScholarshipDetailSheet,
} from './screens/SheetsAndDialogs';
import { VisaServicesScreen } from './screens/VisaServicesScreen';
import { WelcomeHomeScreen } from './screens/WelcomeHomeScreen';
import {
  DEFAULT_JOB_FILTERS,
  type AccountSectionIndex,
  type ApplicationRecord,
  type AppTab,
  type EmployerJobListing,
  type EmployerProfile,
  type EmployerSubmission,
  type HiringEnquiryRecord,
  type JobAlertRecord,
  type JobFilterState,
  type JobRecord,
  type SavedOpportunity,
  type ScholarshipRecord,
  type SeekerProfile,
  type UserAccount,
} from './types/models';

const NAV_ITEMS: Array<{ tab: AppTab; label: string; icon: typeof Home; testId: string }> = [
  { tab: 'home', label: 'Home', icon: Home, testId: 'nav_home' },
  { tab: 'jobs', label: 'Jobs', icon: Search, testId: 'nav_jobs' },
  { tab: 'scholarships', label: 'Scholarships', icon: GraduationCap, testId: 'nav_scholarships' },
  { tab: 'visa', label: 'Visa', icon: Globe, testId: 'nav_visa' },
  { tab: 'account', label: 'Profile', icon: UserIcon, testId: 'nav_profile' },
];

const TAB_TO_PATH: Record<AppTab, string> = {
  home: '/',
  jobs: '/jobs',
  scholarships: '/scholarships',
  visa: '/visa',
  account: '/profile',
};

function parseRoutePath(pathname: string): {
  tab: AppTab;
  accountSection?: AccountSectionIndex;
  authMode?: 'signin' | 'register';
  isProtected: boolean;
} {
  const clean = pathname.replace(/\/+$/, '').toLowerCase() || '/';
  if (clean === '/jobs') return { tab: 'jobs', isProtected: false };
  if (clean === '/scholarships') return { tab: 'scholarships', isProtected: false };
  if (clean === '/visa') return { tab: 'visa', isProtected: false };
  if (clean === '/login' || clean === '/signin') {
    return { tab: 'account', authMode: 'signin', isProtected: false };
  }
  if (clean === '/register' || clean === '/signup') {
    return { tab: 'account', authMode: 'register', isProtected: false };
  }
  if (clean === '/employer') {
    return { tab: 'account', accountSection: 4, isProtected: true };
  }
  if (clean === '/admin') {
    return { tab: 'account', accountSection: 5, isProtected: true };
  }
  if (clean === '/dashboard' || clean === '/profile' || clean === '/account') {
    return { tab: 'account', accountSection: 0, isProtected: true };
  }
  return { tab: 'home', isProtected: false };
}

export default function App() {
  const initialRoute = useMemo(() => parseRoutePath(window.location.pathname), []);
  const [currentTab, setCurrentTab] = useState<AppTab>(initialRoute.tab);
  const [accountInitialSection, setAccountInitialSection] = useState<AccountSectionIndex>(
    initialRoute.accountSection ?? 0
  );
  const [authMode, setAuthMode] = useState<'signin' | 'register'>(
    initialRoute.authMode ?? 'signin'
  );
  const [menuOpen, setMenuOpen] = useState(false);

  const [isLoadingJobs, setIsLoadingJobs] = useState(true);
  const [seededJobs, setSeededJobs] = useState<JobRecord[]>([]);
  const [firestoreApprovedJobs, setFirestoreApprovedJobs] = useState<JobRecord[]>([]);
  const [filters, setFilters] = useState<JobFilterState>(DEFAULT_JOB_FILTERS);
  const [visiblePageCount, setVisiblePageCount] = useState(1);
  const [recentlyViewedJobs, setRecentlyViewedJobs] = useState<JobRecord[]>([]);

  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userAccount, setUserAccount] = useState<UserAccount | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [seekerProfile, setSeekerProfile] = useState<SeekerProfile | null>(null);
  const [employerProfile, setEmployerProfile] = useState<EmployerProfile | null>(null);
  const [employerJobs, setEmployerJobs] = useState<EmployerJobListing[]>([]);
  const [savedOpportunities, setSavedOpportunities] = useState<SavedOpportunity[]>([]);
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [jobAlerts, setJobAlerts] = useState<JobAlertRecord[]>([]);
  const [adminSubmissions, setAdminSubmissions] = useState<EmployerSubmission[]>([]);
  const [adminJobs, setAdminJobs] = useState<EmployerJobListing[]>([]);
  const [employerSubmittedBanner, setEmployerSubmittedBanner] = useState<string | null>(null);

  const [selectedJob, setSelectedJob] = useState<JobRecord | null>(null);
  const [selectedScholarship, setSelectedScholarship] = useState<ScholarshipRecord | null>(null);
  const [reportTarget, setReportTarget] = useState<{ id: string; title: string } | null>(null);
  const [showAuthSheet, setShowAuthSheet] = useState(false);
  const [showHiringEnquiry, setShowHiringEnquiry] = useState(false);

  const [busyAction, setBusyAction] = useState(false);
  const [toast, setToast] = useState<{ message: string; isError: boolean } | null>(null);

  const showNotice = useCallback((message: string) => {
    setToast({ message, isError: false });
  }, []);

  const showError = useCallback((message: string) => {
    setToast({ message, isError: true });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Initial dataset & Firestore connection check
  useEffect(() => {
    let active = true;
    void testConnection();
    loadSeedDataset()
      .then((dataset) => {
        if (!active) return;
        setSeededJobs(dataset.jobs);
      })
      .catch((err) => {
        console.error('Failed to load seed jobs:', err);
      })
      .finally(() => {
        if (active) setIsLoadingJobs(false);
      });

    const unsubJobs = observeApprovedJobs(
      (jobs) => setFirestoreApprovedJobs(jobs),
      () => {
        // Keep seeded jobs gracefully if Firestore is temporarily unreachable
      }
    );

    return () => {
      active = false;
      unsubJobs();
    };
  }, []);

  const clearPrivateState = useCallback(() => {
    setCurrentUser(null);
    setUserAccount(null);
    setIsAdmin(false);
    setSeekerProfile(null);
    setEmployerProfile(null);
    setEmployerJobs([]);
    setSavedOpportunities([]);
    setApplications([]);
    setJobAlerts([]);
    setAdminSubmissions([]);
    setAdminJobs([]);
    setEmployerSubmittedBanner(null);
    setMenuOpen(false);
  }, []);

  // Auth state & per-user Firestore listeners (with registration race protection)
  useEffect(() => {
    let active = true;
    let userUnsubs: Array<() => void> = [];
    const cleanupUserListeners = () => {
      userUnsubs.forEach((fn) => fn());
      userUnsubs = [];
    };

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      cleanupUserListeners();

      if (!user) {
        clearPrivateState();
        if (active) setAuthReady(true);
        return;
      }

      // If registration is actively writing the full profile document, wait for it
      // so we never create an incomplete users/{uid} document first.
      if (isRegistrationInProgress()) {
        await awaitPendingRegistration();
      }
      if (!active) return;

      const emailLower = (user.email || '').toLowerCase();
      const adminFlag = Boolean(
        APP_CONSTANTS.ADMIN_EMAILS.has(emailLower) && user.emailVerified !== false
      );

      setCurrentUser(user);
      setIsAdmin(adminFlag);
      setShowAuthSheet(false);
      setAuthReady(true);

      void ensureUserAccount(
        user.uid,
        user.displayName || emailLower.split('@')[0] || 'Member',
        emailLower
      );

      userUnsubs.push(
        observeUserAccount(user.uid, setUserAccount),
        observeSeekerProfile(user.uid, setSeekerProfile),
        observeEmployerProfile(user.uid, setEmployerProfile),
        observeEmployerJobs(user.uid, setEmployerJobs),
        observeSavedOpportunities(user.uid, setSavedOpportunities),
        observeApplications(user.uid, setApplications),
        observeJobAlerts(user.uid, setJobAlerts)
      );

      if (adminFlag) {
        userUnsubs.push(
          observeAllEmployerSubmissions(setAdminSubmissions, (err) => {
            showError(
              `Could not load admin submissions: ${err instanceof Error ? err.message : 'Error'}`
            );
          }),
          observeAllEmployerJobsForAdmin(setAdminJobs)
        );
      }
    });

    // Listen for token revocation / expiry across tabs.
    const unsubToken = onIdTokenChanged(auth, async (user) => {
      if (!user) return;
      const valid = await isSessionValid(user);
      if (!valid && active) {
        await logoutUser().catch(() => {});
        clearPrivateState();
        setCurrentTab('account');
        setAuthMode('signin');
        window.history.replaceState(null, '', '/login');
        showError('Your session has expired. Please sign in again.');
      }
    });

    // Re-check session validity when the user returns to the tab after leaving it open.
    const handleVisibility = () => {
      if (document.visibilityState !== 'visible') return;
      const user = auth.currentUser;
      if (!user) return;
      void isSessionValid(user).then(async (valid) => {
        if (!valid && active) {
          await logoutUser().catch(() => {});
          clearPrivateState();
          setCurrentTab('account');
          setAuthMode('signin');
          window.history.replaceState(null, '', '/login');
          showError('Your session has expired. Please sign in again.');
        }
      });
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      active = false;
      document.removeEventListener('visibilitychange', handleVisibility);
      cleanupUserListeners();
      unsubToken();
      unsubAuth();
    };
  }, [clearPrivateState, showError]);

  // Browser back/forward button protection for authenticated routes.
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseRoutePath(window.location.pathname);
      if (parsed.isProtected && authReady && !currentUser) {
        setCurrentTab('account');
        setAuthMode('signin');
        window.history.replaceState(null, '', '/login');
        return;
      }
      setCurrentTab(parsed.tab);
      if (parsed.accountSection !== undefined) {
        setAccountInitialSection(parsed.accountSection);
      }
      if (parsed.authMode) {
        setAuthMode(parsed.authMode);
      }
      setMenuOpen(false);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [authReady, currentUser]);

  // Redirect unauthenticated direct visits to protected paths, and move authenticated
  // users off /login or /register onto their dashboard route (/profile).
  useEffect(() => {
    if (!authReady) return;
    const cleanPath = window.location.pathname.replace(/\/+$/, '').toLowerCase() || '/';
    const parsed = parseRoutePath(cleanPath);
    if (parsed.isProtected && !currentUser && cleanPath !== '/login') {
      setAuthMode('signin');
      setCurrentTab('account');
      window.history.replaceState(null, '', '/login');
      return;
    }
    if (currentUser && (cleanPath === '/login' || cleanPath === '/signin' || cleanPath === '/register' || cleanPath === '/signup')) {
      setCurrentTab('account');
      window.history.replaceState(null, '', '/profile');
    }
  }, [authReady, currentUser]);

  const allJobs = useMemo(
    () => mergeJobDatabases(firestoreApprovedJobs, seededJobs),
    [firestoreApprovedJobs, seededJobs]
  );

  const stats = useMemo(() => computeDatabaseStats(allJobs), [allJobs]);
  const homeSections = useMemo(() => buildHomepageSections(allJobs), [allJobs]);

  const savedIds = useMemo(
    () => new Set(savedOpportunities.map((s) => s.opportunityId)),
    [savedOpportunities]
  );
  const appliedIds = useMemo(
    () => new Set(applications.map((a) => a.opportunityId)),
    [applications]
  );

  const filteredJobs = useMemo(
    () =>
      filterAndSortJobs(
        allJobs,
        filters,
        savedIds,
        seekerProfile?.jobCategory,
        seekerProfile?.preferredDestination
      ),
    [allJobs, filters, savedIds, seekerProfile?.jobCategory, seekerProfile?.preferredDestination]
  );

  const notificationCount = jobAlerts.length > 0 ? jobAlerts.length : currentUser && !seekerProfile ? 1 : 0;

  const handleNavigateTab = useCallback((tab: AppTab, accountSection?: AccountSectionIndex) => {
    setCurrentTab(tab);
    setMenuOpen(false);
    if (accountSection !== undefined) {
      setAccountInitialSection(accountSection);
    }
    const targetPath = tab === 'account' && !currentUser ? '/login' : TAB_TO_PATH[tab];
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentUser]);

  const openAuth = useCallback((mode: 'signin' | 'register') => {
    setAuthMode(mode);
    setMenuOpen(false);
    setCurrentTab('account');
    const targetPath = mode === 'register' ? '/register' : '/login';
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSignOut = useCallback(async () => {
    setMenuOpen(false);
    setSelectedJob(null);
    setSelectedScholarship(null);
    setReportTarget(null);
    setShowHiringEnquiry(false);
    setShowAuthSheet(false);
    try {
      await logoutUser();
      clearPrivateState();
      setCurrentTab('home');
      setAccountInitialSection(0);
      // Replace history entry so the browser Back button cannot reopen a protected dashboard.
      window.history.replaceState(null, '', '/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showNotice('You have been signed out.');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Could not sign out. Please try again.');
    }
  }, [clearPrivateState, showError, showNotice]);

  const handleOpenJobsPreset = useCallback(
    (opts: {
      query?: string;
      country?: string;
      category?: string;
      visaFilter?: 'all' | 'any_sponsored';
      internshipsOnly?: boolean;
    }) => {
      setFilters({
        ...DEFAULT_JOB_FILTERS,
        query: opts.query || '',
        country: opts.country || 'All',
        category: opts.category || 'All',
        visaFilter: opts.visaFilter || 'all',
        internshipsOnly: Boolean(opts.internshipsOnly),
      });
      setVisiblePageCount(1);
      setCurrentTab('jobs');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleUpdateFilters = useCallback((patch: Partial<JobFilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setVisiblePageCount(1);
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilters(DEFAULT_JOB_FILTERS);
    setVisiblePageCount(1);
  }, []);

  const handleOpenJobDetail = useCallback((job: JobRecord) => {
    setSelectedJob(job);
    setRecentlyViewedJobs((prev) => [job, ...prev.filter((j) => j.id !== job.id)].slice(0, 6));
  }, []);

  const handleToggleSaveJob = useCallback(
    async (job: JobRecord) => {
      if (!currentUser) {
        setAuthMode('signin');
        setShowAuthSheet(true);
        showNotice('Sign in to save opportunities.');
        return;
      }
      try {
        const saved = await toggleSavedOpportunity({
          opportunityId: job.id,
          opportunityType: 'job',
          title: job.title,
          organization: job.companyName,
          country: job.destinationCountry,
          sourceName: job.sourceName,
          currentlySaved: savedIds.has(job.id),
        });
        showNotice(saved ? 'Saved to your bookmarks.' : 'Removed from saved listings.');
      } catch (err) {
        showError(`Could not update bookmark: ${err instanceof Error ? err.message : 'Error'}`);
      }
    },
    [currentUser, savedIds, showError, showNotice]
  );

  const handleToggleSaveScholarship = useCallback(
    async (scholarship: ScholarshipRecord) => {
      if (!currentUser) {
        setAuthMode('signin');
        setShowAuthSheet(true);
        showNotice('Sign in to save scholarships.');
        return;
      }
      try {
        const saved = await toggleSavedOpportunity({
          opportunityId: scholarship.id,
          opportunityType: 'scholarship',
          title: scholarship.title,
          organization: scholarship.provider,
          country: scholarship.country,
          sourceName: scholarship.sourceName,
          currentlySaved: savedIds.has(scholarship.id),
        });
        showNotice(saved ? 'Scholarship saved.' : 'Scholarship removed.');
      } catch (err) {
        showError(`Could not update bookmark: ${err instanceof Error ? err.message : 'Error'}`);
      }
    },
    [currentUser, savedIds, showError, showNotice]
  );

  const handleApplyJob = useCallback(
    async (job: JobRecord, coverNote: string) => {
      if (!currentUser) {
        setAuthMode('signin');
        setShowAuthSheet(true);
        showNotice('Sign in to apply.');
        return;
      }
      setBusyAction(true);
      try {
        await submitApplication({
          opportunityId: job.id,
          opportunityType: 'job',
          title: job.title,
          companyName: job.companyName,
          destinationCountry: job.destinationCountry,
          coverNote,
          sourceName: job.sourceName,
        });
        showNotice('Application submitted successfully.');
        setSelectedJob(null);
      } catch (err) {
        showError(err instanceof Error ? err.message : 'Failed to submit application.');
      } finally {
        setBusyAction(false);
      }
    },
    [currentUser, showError, showNotice]
  );

  const handleSaveSeekerProfile = useCallback(
    async (profile: SeekerProfile) => {
      if (!currentUser) {
        setAuthMode('signin');
        setShowAuthSheet(true);
        return;
      }
      setBusyAction(true);
      try {
        await saveSeekerProfile(profile);
        showNotice('Profile saved.');
      } catch (err) {
        showError(`Failed to save profile: ${err instanceof Error ? err.message : 'Error'}`);
      } finally {
        setBusyAction(false);
      }
    },
    [currentUser, showError, showNotice]
  );

  const handleSubmitEmployer = useCallback(
    async (profile: EmployerProfile) => {
      if (!currentUser) {
        setAuthMode('signin');
        setShowAuthSheet(true);
        return;
      }
      setBusyAction(true);
      try {
        await submitEmployerForReview(profile);
        setEmployerSubmittedBanner(
          'Your details have been submitted and are under review. Our admin team will review and approve your employer account shortly.'
        );
        showNotice('Your details have been submitted and are under review.');
      } catch (err) {
        showError(`Could not submit details: ${err instanceof Error ? err.message : 'Error'}`);
      } finally {
        setBusyAction(false);
      }
    },
    [currentUser, showError, showNotice]
  );

  const handlePostEmployerJob = useCallback(
    async (job: EmployerJobListing, onDone: () => void) => {
      setBusyAction(true);
      try {
        await createEmployerJob(job);
        showNotice('Job listing submitted and is under admin review.');
        onDone();
      } catch (err) {
        showError(`Could not post job: ${err instanceof Error ? err.message : 'Error'}`);
      } finally {
        setBusyAction(false);
      }
    },
    [showError, showNotice]
  );

  const handleCloseEmployerJob = useCallback(
    async (jobId: string) => {
      try {
        await closeEmployerJob(jobId);
        showNotice('Listing closed.');
      } catch (err) {
        showError(`Failed to close listing: ${err instanceof Error ? err.message : 'Error'}`);
      }
    },
    [showError, showNotice]
  );

  const handleReviewSubmission = useCallback(
    async (employerId: string, status: 'approved' | 'rejected') => {
      setBusyAction(true);
      try {
        await reviewEmployerSubmission(employerId, status);
        showNotice(status === 'approved' ? 'Employer approved.' : 'Employer rejected.');
      } catch (err) {
        showError(`Review update failed: ${err instanceof Error ? err.message : 'Error'}`);
      } finally {
        setBusyAction(false);
      }
    },
    [showError, showNotice]
  );

  const handleReviewJob = useCallback(
    async (jobId: string, status: 'approved' | 'rejected') => {
      setBusyAction(true);
      try {
        await reviewEmployerJobListing(jobId, status);
        showNotice(`Listing marked as ${status}.`);
      } catch (err) {
        showError(`Update failed: ${err instanceof Error ? err.message : 'Error'}`);
      } finally {
        setBusyAction(false);
      }
    },
    [showError, showNotice]
  );

  const handleSaveAlert = useCallback(
    async (label: string) => {
      if (!currentUser) {
        setAuthMode('signin');
        setShowAuthSheet(true);
        showNotice('Sign in to save job alerts.');
        return;
      }
      try {
        await saveJobAlert({
          label,
          query: filters.query,
          country: filters.country,
          category: filters.category,
          visaFilter: filters.visaFilter,
        });
        showNotice('Job alert saved.');
      } catch (err) {
        showError(`Failed to save alert: ${err instanceof Error ? err.message : 'Error'}`);
      }
    },
    [currentUser, filters, showError, showNotice]
  );

  const handleDeleteAlert = useCallback(
    async (alertId: string) => {
      try {
        await deleteJobAlert(alertId);
        showNotice('Alert removed.');
      } catch (err) {
        showError(`Failed to remove alert: ${err instanceof Error ? err.message : 'Error'}`);
      }
    },
    [showError, showNotice]
  );

  const handleSubmitHiringEnquiry = useCallback(
    async (enquiry: HiringEnquiryRecord) => {
      if (!currentUser) {
        setAuthMode('signin');
        setShowAuthSheet(true);
        showNotice('Sign in to submit an enquiry.');
        return;
      }
      setBusyAction(true);
      try {
        const ref = await submitHiringEnquiry(enquiry);
        showNotice(`Enquiry submitted (${ref}).`);
        setShowHiringEnquiry(false);
      } catch (err) {
        showError(`Enquiry failed: ${err instanceof Error ? err.message : 'Error'}`);
      } finally {
        setBusyAction(false);
      }
    },
    [currentUser, showError, showNotice]
  );

  const handleOpenReport = useCallback(
    (id: string, title: string) => {
      setSelectedJob(null);
      if (!currentUser) {
        setAuthMode('signin');
        setShowAuthSheet(true);
        showNotice('Sign in to report a listing.');
        return;
      }
      setReportTarget({ id, title });
    },
    [currentUser, showNotice]
  );

  const handleSubmitReport = useCallback(
    async (reason: string, details: string) => {
      if (!reportTarget) return;
      setBusyAction(true);
      try {
        await submitListingReport({
          opportunityId: reportTarget.id,
          opportunityTitle: reportTarget.title,
          reason,
          details,
        });
        setReportTarget(null);
        showNotice('Thank you. Our team will review this report.');
      } catch (err) {
        showError(`Report failed: ${err instanceof Error ? err.message : 'Error'}`);
      } finally {
        setBusyAction(false);
      }
    },
    [reportTarget, showError, showNotice]
  );

  return (
    <div className="min-h-screen bg-[#F4F7FC] text-[#071E46] flex flex-col">
      {/* Sticky White Top Header matching TimeStamp Careers screenshots */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E1E8F2] shadow-[0_2px_10px_rgba(7,30,70,0.04)]">
        <div className="max-w-[960px] mx-auto px-4 h-[64px] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleNavigateTab('home')}
            className="flex items-center gap-2.5 text-left shrink-0 cursor-pointer"
          >
            <span className="w-9 h-9 rounded-[11px] bg-[#071E46] text-white font-display font-extrabold text-[14px] flex items-center justify-center shadow-sm">
              TS
            </span>
            <span className="font-display text-[17px] font-extrabold text-[#071E46] tracking-tight">
              {APP_CONSTANTS.APP_NAME}
            </span>
          </button>

          {/* Desktop Navigation Links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map(({ tab, label }) => {
              const active = currentTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => handleNavigateTab(tab)}
                  className={`px-3.5 py-2 rounded-full text-[13.5px] font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EEF4FF] text-[#1250D8]'
                      : 'text-[#475B7A] hover:text-[#071E46] hover:bg-[#F4F7FC]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Right Actions matching screenshots */}
          <div className="flex items-center gap-2 shrink-0">
            {currentUser ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNavigateTab('account', 1)}
                  aria-label="Notifications and alerts"
                  className="relative w-10 h-10 rounded-full hover:bg-[#F4F7FC] flex items-center justify-center text-[#071E46] cursor-pointer"
                >
                  <Bell size={21} strokeWidth={1.9} />
                  {notificationCount > 0 && (
                    <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EF4444] text-white text-[10px] font-bold flex items-center justify-center leading-none">
                      {notificationCount}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-label="Open menu"
                  className="w-10 h-10 rounded-xl bg-[#F4F7FC] hover:bg-[#E7EEF9] border border-[#DCE6F5] flex items-center justify-center text-[#071E46] cursor-pointer"
                >
                  {menuOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuth('signin')}
                  className="min-h-[38px] px-4 py-1.5 rounded-full border border-[#C7D7EE] bg-white hover:bg-[#F4F7FC] text-[#071E46] text-[13px] font-bold transition-colors cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => openAuth('register')}
                  className="min-h-[38px] px-4 py-1.5 rounded-full bg-[#071E46] hover:bg-[#0D2F6B] text-white text-[13px] font-bold transition-colors cursor-pointer"
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>

        {/* Hamburger Menu Drawer */}
        {menuOpen && currentUser && (
          <div className="border-t border-[#E1E8F2] bg-white shadow-lg">
            <div className="max-w-[960px] mx-auto px-4 py-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => handleNavigateTab('account', 2)}
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl hover:bg-[#F4F7FC] text-[14px] font-semibold text-[#071E46] text-left cursor-pointer"
              >
                <UserIcon size={17} className="text-[#1250D8]" />
                <span>My Profile</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavigateTab('account', 0)}
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl hover:bg-[#F4F7FC] text-[14px] font-semibold text-[#071E46] text-left cursor-pointer"
              >
                <Briefcase size={17} className="text-[#1250D8]" />
                <span>My Applications</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavigateTab('account', 1)}
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl hover:bg-[#F4F7FC] text-[14px] font-semibold text-[#071E46] text-left cursor-pointer"
              >
                <Bookmark size={17} className="text-[#1250D8]" />
                <span>Saved &amp; Alerts</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavigateTab('account', 3)}
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl hover:bg-[#F4F7FC] text-[14px] font-semibold text-[#071E46] text-left cursor-pointer"
              >
                <ArrowLeftRight size={17} className="text-[#1250D8]" />
                <span>FX Calculator</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavigateTab('account', 4)}
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl hover:bg-[#F4F7FC] text-[14px] font-semibold text-[#071E46] text-left cursor-pointer"
              >
                <Building2 size={17} className="text-[#1250D8]" />
                <span>Employer Portal</span>
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => handleNavigateTab('account', 5)}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl hover:bg-[#F4F7FC] text-[14px] font-semibold text-[#071E46] text-left cursor-pointer"
                >
                  <ShieldCheck size={17} className="text-[#146C43]" />
                  <span>Admin Review</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  void shareApp(showNotice);
                }}
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl hover:bg-[#F4F7FC] text-[14px] font-semibold text-[#071E46] text-left cursor-pointer"
              >
                <Share2 size={17} className="text-[#1250D8]" />
                <span>Share {APP_CONSTANTS.APP_NAME}</span>
              </button>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl hover:bg-[#FEF2F2] text-[14px] font-semibold text-[#B91C1C] text-left cursor-pointer"
              >
                <LogOut size={17} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content with generous bottom padding so mobile bottom nav never overlaps content */}
      <main className="flex-1 w-full max-w-[760px] mx-auto px-4 pt-4 pb-24 md:pb-10">
        {currentTab === 'home' && (
          <WelcomeHomeScreen
            userName={userAccount?.fullName || seekerProfile?.fullName || currentUser?.displayName}
            userEmail={currentUser?.email}
            applicationsCount={applications.length}
            isLoadingJobs={isLoadingJobs}
            stats={stats}
            allJobs={allJobs}
            homeSections={homeSections}
            savedIds={savedIds}
            appliedIds={appliedIds}
            onNavigateTab={handleNavigateTab}
            onOpenJobsPreset={handleOpenJobsPreset}
            onOpenJobDetail={handleOpenJobDetail}
            onToggleSaveJob={handleToggleSaveJob}
            onOpenScholarship={setSelectedScholarship}
            onOpenHiringEnquiry={() => setShowHiringEnquiry(true)}
            onNotice={showNotice}
          />
        )}

        {currentTab === 'jobs' && (
          <OpportunityHubScreen
            filters={filters}
            filteredJobs={filteredJobs}
            stats={stats}
            visiblePageCount={visiblePageCount}
            recentlyViewedJobs={recentlyViewedJobs}
            savedIds={savedIds}
            appliedIds={appliedIds}
            savedCount={savedOpportunities.length}
            onUpdateFilters={handleUpdateFilters}
            onClearFilters={handleClearFilters}
            onLoadMore={() => setVisiblePageCount((c) => c + 1)}
            onOpenJobDetail={handleOpenJobDetail}
            onToggleSaveJob={handleToggleSaveJob}
            onSaveAlert={handleSaveAlert}
          />
        )}

        {currentTab === 'scholarships' && (
          <ScholarshipsScreen
            savedIds={savedIds}
            onToggleSave={handleToggleSaveScholarship}
            onOpenDetail={setSelectedScholarship}
          />
        )}

        {currentTab === 'visa' && <VisaServicesScreen onNotice={showNotice} />}

        {currentTab === 'account' && (
          <AccountScreen
            user={currentUser}
            authReady={authReady}
            userAccount={userAccount}
            isAdmin={isAdmin}
            accountInitialSection={accountInitialSection}
            authMode={authMode}
            busyAction={busyAction}
            seekerProfile={seekerProfile}
            employerProfile={employerProfile}
            employerJobs={employerJobs}
            savedOpportunities={savedOpportunities}
            applications={applications}
            jobAlerts={jobAlerts}
            adminSubmissions={adminSubmissions}
            adminJobs={adminJobs}
            employerSubmittedBanner={employerSubmittedBanner}
            onNotice={showNotice}
            onSaveSeekerProfile={handleSaveSeekerProfile}
            onSubmitEmployer={handleSubmitEmployer}
            onPostEmployerJob={handlePostEmployerJob}
            onCloseEmployerJob={handleCloseEmployerJob}
            onDeleteAlert={handleDeleteAlert}
            onReviewSubmission={handleReviewSubmission}
            onReviewJob={handleReviewJob}
            onSelectSection={setAccountInitialSection}
            onBackToJobs={() => handleNavigateTab('jobs')}
            onSignOut={() => void handleSignOut()}
          />
        )}
      </main>

      {/* Fixed Mobile Bottom Navigation Bar (Home, Jobs, Scholarships, Visa, Profile) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[#E1E8F2] shadow-[0_-4px_16px_rgba(7,30,70,0.06)] z-40 grid grid-cols-5 h-[68px]"
      >
        {NAV_ITEMS.map(({ tab, label, icon: Icon, testId }) => {
          const active = currentTab === tab;
          return (
            <button
              key={tab}
              type="button"
              data-testid={testId}
              onClick={() => handleNavigateTab(tab)}
              className="relative flex flex-col items-center justify-center gap-1 cursor-pointer"
            >
              <Icon
                size={22}
                strokeWidth={active ? 2.4 : 1.8}
                className={active ? 'text-[#071E46]' : 'text-[#3B4C6B]'}
              />
              <span
                className={`text-[11px] leading-tight truncate max-w-full px-1 ${
                  active ? 'font-extrabold text-[#071E46]' : 'font-medium text-[#3B4C6B]'
                }`}
              >
                {label}
              </span>
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 inset-x-3 h-[3px] rounded-t-full bg-[#1250D8]"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Floating Green WhatsApp Support Button */}
      <a
        href={buildWhatsAppUrl()}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="whatsapp_fab"
        aria-label={`Chat with ${APP_CONSTANTS.APP_NAME} on WhatsApp`}
        className="fixed right-4 bottom-[82px] md:bottom-6 z-40 w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white ring-4 ring-white shadow-[0_6px_22px_rgba(37,211,102,0.45)] flex items-center justify-center transition-transform active:scale-95"
      >
        <MessageCircle size={28} fill="currentColor" strokeWidth={1.6} />
      </a>

      {/* Toast / Snackbar */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed left-1/2 -translate-x-1/2 bottom-[88px] md:bottom-6 z-50 max-w-[92vw] sm:max-w-md rounded-2xl px-4 py-3 shadow-lg flex items-center gap-3 text-[13px] font-semibold ${
            toast.isError ? 'bg-[#B91C1C] text-white' : 'bg-[#071E46] text-white'
          }`}
        >
          <span className="leading-[18px]">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="opacity-80 hover:opacity-100 shrink-0 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Active Modals & Sheets */}
      {selectedJob && (
        <JobDetailSheet
          job={selectedJob}
          isSaved={savedIds.has(selectedJob.id)}
          isApplied={appliedIds.has(selectedJob.id)}
          busy={busyAction}
          onDismiss={() => setSelectedJob(null)}
          onToggleSave={() => void handleToggleSaveJob(selectedJob)}
          onApply={(note) => void handleApplyJob(selectedJob, note)}
          onReport={() => handleOpenReport(selectedJob.id, selectedJob.title)}
          onNotice={showNotice}
        />
      )}

      {selectedScholarship && (
        <ScholarshipDetailSheet
          scholarship={selectedScholarship}
          isSaved={savedIds.has(selectedScholarship.id)}
          onDismiss={() => setSelectedScholarship(null)}
          onToggleSave={() => void handleToggleSaveScholarship(selectedScholarship)}
        />
      )}

      {reportTarget && (
        <ReportListingDialog
          title={reportTarget.title}
          busy={busyAction}
          onDismiss={() => setReportTarget(null)}
          onSubmit={(reason, details) => void handleSubmitReport(reason, details)}
        />
      )}

      {showHiringEnquiry && (
        <HiringEnquirySheet
          defaultEmail={currentUser?.email || ''}
          defaultName={currentUser?.displayName || ''}
          busy={busyAction}
          onDismiss={() => setShowHiringEnquiry(false)}
          onSubmit={(enquiry) => void handleSubmitHiringEnquiry(enquiry)}
        />
      )}

      {showAuthSheet && (
        <AuthPromptSheet
          initialMode={authMode}
          onDismiss={() => setShowAuthSheet(false)}
        />
      )}
    </div>
  );
}
