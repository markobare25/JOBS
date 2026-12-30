import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Briefcase,
  Globe2,
  GraduationCap,
  Home,
  MessageCircle,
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
import { buildWhatsAppUrl } from './lib/externalActions';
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
} from './types/models';

const NAV_ITEMS: Array<{ tab: AppTab; label: string; icon: typeof Home; testId: string }> = [
  { tab: 'home', label: 'Home', icon: Home, testId: 'nav_home' },
  { tab: 'jobs', label: 'Jobs', icon: Briefcase, testId: 'nav_jobs' },
  { tab: 'scholarships', label: 'Awards', icon: GraduationCap, testId: 'nav_scholarships' },
  { tab: 'visa', label: 'Visa', icon: Globe2, testId: 'nav_visa' },
  { tab: 'account', label: 'Account', icon: UserIcon, testId: 'nav_account' },
];

export default function App() {
  const [currentTab, setCurrentTab] = useState<AppTab>('home');
  const [accountInitialSection, setAccountInitialSection] = useState<AccountSectionIndex>(0);

  const [isLoadingJobs, setIsLoadingJobs] = useState(true);
  const [seededJobs, setSeededJobs] = useState<JobRecord[]>([]);
  const [firestoreApprovedJobs, setFirestoreApprovedJobs] = useState<JobRecord[]>([]);
  const [filters, setFilters] = useState<JobFilterState>(DEFAULT_JOB_FILTERS);
  const [visiblePageCount, setVisiblePageCount] = useState(1);
  const [recentlyViewedJobs, setRecentlyViewedJobs] = useState<JobRecord[]>([]);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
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

  const [authLoading, setAuthLoading] = useState(false);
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

  // Auth state & per-user Firestore listeners
  useEffect(() => {
    let userUnsubs: Array<() => void> = [];
    const cleanupUserListeners = () => {
      userUnsubs.forEach((fn) => fn());
      userUnsubs = [];
    };

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      cleanupUserListeners();
      const emailLower = (user?.email || '').toLowerCase();
      const adminFlag = Boolean(
        user && APP_CONSTANTS.ADMIN_EMAILS.has(emailLower) && user.emailVerified !== false
      );

      if (!user) {
        setCurrentUser(null);
        setIsAdmin(false);
        setSeekerProfile(null);
        setEmployerProfile(null);
        setEmployerJobs([]);
        setSavedOpportunities([]);
        setApplications([]);
        setJobAlerts([]);
        setAdminSubmissions([]);
        setAdminJobs([]);
        return;
      }

      setCurrentUser(user);
      setIsAdmin(adminFlag);
      setShowAuthSheet(false);

      void ensureUserAccount(
        user.uid,
        user.displayName || user.email?.split('@')[0] || 'Member',
        user.email || ''
      );

      userUnsubs.push(
        observeUserAccount(user.uid, () => {
          // Account doc stays synced in Firestore
        }),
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

    return () => {
      cleanupUserListeners();
      unsubAuth();
    };
  }, [showError]);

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

  const handleNavigateTab = useCallback((tab: AppTab, accountSection?: AccountSectionIndex) => {
    setCurrentTab(tab);
    if (accountSection !== undefined) {
      setAccountInitialSection(accountSection);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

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
        setShowAuthSheet(true);
        showNotice('Sign in with Google to save opportunities.');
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
        setShowAuthSheet(true);
        showNotice('Sign in with Google to save scholarships.');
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
        setShowAuthSheet(true);
        showNotice('Sign in with Google to apply.');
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
    <div className="min-h-screen bg-[#F7F5F5] text-[#242124] flex flex-col min-[600px]:flex-row">
      {/* Desktop / Tablet Navigation Rail (>= 600px) */}
      <aside
        aria-label="Primary navigation"
        className="hidden min-[600px]:flex flex-col items-center gap-2 w-[84px] shrink-0 bg-white border-r border-[#EBE2E2] sticky top-0 h-screen py-5 px-2 z-30"
      >
        {NAV_ITEMS.map(({ tab, label, icon: Icon, testId }) => {
          const active = currentTab === tab;
          return (
            <button
              key={tab}
              type="button"
              data-testid={testId}
              onClick={() => handleNavigateTab(tab)}
              className="w-full flex flex-col items-center gap-1 py-1.5 group cursor-pointer"
            >
              <span
                className={`w-14 h-8 rounded-full flex items-center justify-center transition-colors ${
                  active
                    ? 'bg-[#F1DCE8] text-[#A94F68]'
                    : 'text-[#777078] group-hover:bg-[#FCF9FA] group-hover:text-[#242124]'
                }`}
              >
                <Icon size={20} strokeWidth={active ? 2.2 : 1.8} />
              </span>
              <span
                className={`text-[11px] font-semibold leading-tight ${
                  active ? 'text-[#A94F68]' : 'text-[#777078]'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 flex justify-center px-4 pt-4 pb-24 min-[600px]:pb-8 min-[600px]:px-6">
        <div className="w-full max-w-[720px]">
          {currentTab === 'home' && (
            <WelcomeHomeScreen
              isLoadingJobs={isLoadingJobs}
              stats={stats}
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
              isAdmin={isAdmin}
              accountInitialSection={accountInitialSection}
              authLoading={authLoading}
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
              onSetAuthLoading={setAuthLoading}
              onError={showError}
              onNotice={showNotice}
              onSaveSeekerProfile={handleSaveSeekerProfile}
              onSubmitEmployer={handleSubmitEmployer}
              onPostEmployerJob={handlePostEmployerJob}
              onCloseEmployerJob={handleCloseEmployerJob}
              onDeleteAlert={handleDeleteAlert}
              onReviewSubmission={handleReviewSubmission}
              onReviewJob={handleReviewJob}
              onSelectSection={setAccountInitialSection}
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar (< 600px) */}
      <nav
        aria-label="Primary navigation"
        className="min-[600px]:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[#EBE2E2] z-30 grid grid-cols-5 h-[68px] px-1"
      >
        {NAV_ITEMS.map(({ tab, label, icon: Icon, testId }) => {
          const active = currentTab === tab;
          return (
            <button
              key={tab}
              type="button"
              data-testid={testId}
              onClick={() => handleNavigateTab(tab)}
              className="flex flex-col items-center justify-center gap-0.5 cursor-pointer"
            >
              <span
                className={`w-12 h-7 rounded-full flex items-center justify-center transition-colors ${
                  active ? 'bg-[#F1DCE8] text-[#A94F68]' : 'text-[#777078]'
                }`}
              >
                <Icon size={19} strokeWidth={active ? 2.2 : 1.8} />
              </span>
              <span
                className={`text-[11px] font-semibold leading-tight ${
                  active ? 'text-[#A94F68]' : 'text-[#777078]'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Floating WhatsApp Support Button */}
      <a
        href={buildWhatsAppUrl()}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="whatsapp_fab"
        aria-label={`Chat with ${APP_CONSTANTS.APP_NAME} on WhatsApp`}
        className="fixed right-4 bottom-[84px] min-[600px]:bottom-6 z-40 w-14 h-14 rounded-2xl bg-[#25D366] hover:bg-[#1FB858] text-white shadow-lg flex items-center justify-center transition-transform active:scale-95"
      >
        <MessageCircle size={26} fill="currentColor" strokeWidth={1.6} />
      </a>

      {/* Toast / Snackbar */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed left-1/2 -translate-x-1/2 bottom-[90px] min-[600px]:bottom-6 z-50 max-w-[92vw] sm:max-w-md rounded-2xl px-4 py-3 shadow-lg flex items-center gap-3 text-[13px] font-semibold ${
            toast.isError
              ? 'bg-[#B3261E] text-white'
              : 'bg-[#242124] text-white'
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
          isLoading={authLoading}
          onSetLoading={setAuthLoading}
          onError={showError}
          onDismiss={() => setShowAuthSheet(false)}
        />
      )}
    </div>
  );
}
