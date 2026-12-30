import {
  Bookmark,
  Briefcase,
  Globe,
  GraduationCap,
  Home,
  MessageCircle,
  Search,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { APP_CONSTANTS, OFFICIAL_SCHOLARSHIP_PORTALS } from './data/constants';
import {
  buildHomepageSections,
  filterAndSortJobs,
  getDisplaySalary,
  mergeJobDatabases,
} from './data/jobFormatting';
import {
  buildEmailUrl,
  buildTelegramUrl,
  buildWhatsAppUrl,
  formatWhatsAppHiringMessage,
  formatWhatsAppReportMessage,
  openExternalUrl,
  type WhatsAppActionContext,
} from './lib/externalActions';
import { testConnection } from './lib/firebase';
import { observeApprovedJobs } from './lib/firestoreRepository';
import {
  createReferenceCode,
  loadLocalAlerts,
  loadLocalRequests,
  loadLocalSaved,
  loadSavedApplicant,
  saveApplicantInfo,
  saveLocalAlerts,
  saveLocalRequests,
  saveLocalSaved,
  type ApplicantInfo,
  type LocalWhatsAppRequest,
} from './lib/localPortalStorage';
import { loadSeedDataset } from './lib/seedRepository';
import { AccountScreen } from './screens/AccountScreen';
import { JobDetailPage } from './screens/JobDetailPage';
import { OpportunityHubScreen } from './screens/OpportunityHubScreen';
import { ScholarshipDetailPage } from './screens/ScholarshipDetailPage';
import { ScholarshipsScreen } from './screens/ScholarshipsScreen';
import {
  ApplicationFormModal,
  HiringEnquirySheet,
  ReportListingDialog,
} from './screens/SheetsAndDialogs';
import { VisaServicesScreen } from './screens/VisaServicesScreen';
import { WelcomeHomeScreen } from './screens/WelcomeHomeScreen';
import {
  DEFAULT_JOB_FILTERS,
  type AccountSectionIndex,
  type AppTab,
  type CountryGuide,
  type HiringEnquiryRecord,
  type JobAlertRecord,
  type JobFilterState,
  type JobRecord,
  type SavedOpportunity,
  type ScholarshipRecord,
} from './types/models';

const NAV_ITEMS: Array<{ tab: AppTab; label: string; icon: typeof Home; testId: string }> = [
  { tab: 'home', label: 'Home', icon: Home, testId: 'nav_home' },
  { tab: 'jobs', label: 'Jobs', icon: Search, testId: 'nav_jobs' },
  { tab: 'scholarships', label: 'Scholarships', icon: GraduationCap, testId: 'nav_scholarships' },
  { tab: 'visa', label: 'Visa', icon: Globe, testId: 'nav_visa' },
  { tab: 'account', label: 'Saved', icon: Bookmark, testId: 'nav_saved' },
];

const TAB_TO_PATH: Record<AppTab, string> = {
  home: '/',
  jobs: '/jobs',
  scholarships: '/scholarships',
  visa: '/visa',
  account: '/saved',
};

function parseRoutePath(pathname: string): {
  tab: AppTab;
  accountSection?: AccountSectionIndex;
  jobId?: string;
  scholarshipId?: string;
} {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const lower = clean.toLowerCase();

  if (lower.startsWith('/jobs/')) {
    const rawId = clean.slice('/jobs/'.length);
    return { tab: 'jobs', jobId: decodeURIComponent(rawId) };
  }
  if (lower.startsWith('/scholarships/')) {
    const rawId = clean.slice('/scholarships/'.length);
    return { tab: 'scholarships', scholarshipId: decodeURIComponent(rawId) };
  }
  if (lower === '/jobs') return { tab: 'jobs' };
  if (lower === '/scholarships') return { tab: 'scholarships' };
  if (lower === '/visa') return { tab: 'visa' };
  if (lower === '/payments' || lower === '/pay') return { tab: 'account', accountSection: 3 };
  if (lower === '/employer' || lower === '/hire') return { tab: 'account', accountSection: 4 };
  if (lower === '/saved') return { tab: 'account', accountSection: 1 };
  if (
    lower === '/applications' ||
    lower === '/requests' ||
    lower === '/profile' ||
    lower === '/dashboard'
  ) {
    return { tab: 'account', accountSection: 0 };
  }
  return { tab: 'home' };
}

export default function App() {
  const initialRoute = useMemo(() => parseRoutePath(window.location.pathname), []);
  const [currentTab, setCurrentTab] = useState<AppTab>(initialRoute.tab);
  const [accountInitialSection, setAccountInitialSection] = useState<AccountSectionIndex>(
    initialRoute.accountSection ?? 0
  );
  const [activeJobId, setActiveJobId] = useState<string | null>(initialRoute.jobId ?? null);
  const [activeScholarshipId, setActiveScholarshipId] = useState<string | null>(
    initialRoute.scholarshipId ?? null
  );

  const [isLoadingJobs, setIsLoadingJobs] = useState(true);
  const [seededJobs, setSeededJobs] = useState<JobRecord[]>([]);
  const [firestoreApprovedJobs, setFirestoreApprovedJobs] = useState<JobRecord[]>([]);
  const [filters, setFilters] = useState<JobFilterState>(DEFAULT_JOB_FILTERS);
  const [visiblePageCount, setVisiblePageCount] = useState(1);

  // Open, login-free local persistence
  const [applicantInfo, setApplicantInfo] = useState<ApplicantInfo | null>(() =>
    loadSavedApplicant()
  );
  const [savedOpportunities, setSavedOpportunities] = useState<SavedOpportunity[]>(() =>
    loadLocalSaved()
  );
  const [requests, setRequests] = useState<LocalWhatsAppRequest[]>(() => loadLocalRequests());
  const [jobAlerts, setJobAlerts] = useState<JobAlertRecord[]>(() => loadLocalAlerts());

  const [applicationContext, setApplicationContext] = useState<WhatsAppActionContext | null>(null);
  const [reportTarget, setReportTarget] = useState<{ id: string; title: string } | null>(null);
  const [showHiringEnquiry, setShowHiringEnquiry] = useState(false);

  const [toast, setToast] = useState<{ message: string } | null>(null);

  const showNotice = useCallback((message: string) => {
    setToast({ message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Initial dataset & read-only public approved jobs listener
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
        // Gracefully keep bundled verified dataset if remote catalog is unreachable.
      }
    );

    return () => {
      active = false;
      unsubJobs();
    };
  }, []);

  // Browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseRoutePath(window.location.pathname);
      setCurrentTab(parsed.tab);
      setActiveJobId(parsed.jobId ?? null);
      setActiveScholarshipId(parsed.scholarshipId ?? null);
      if (parsed.accountSection !== undefined) {
        setAccountInitialSection(parsed.accountSection);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const allJobs = useMemo(
    () => mergeJobDatabases(firestoreApprovedJobs, seededJobs),
    [firestoreApprovedJobs, seededJobs]
  );

  const activeJob = useMemo(
    () => (activeJobId ? allJobs.find((j) => j.id === activeJobId) ?? null : null),
    [allJobs, activeJobId]
  );

  const activeScholarship = useMemo(
    () =>
      activeScholarshipId
        ? OFFICIAL_SCHOLARSHIP_PORTALS.find((s) => s.id === activeScholarshipId) ?? null
        : null,
    [activeScholarshipId]
  );

  const savedIds = useMemo(
    () => new Set(savedOpportunities.map((s) => s.opportunityId)),
    [savedOpportunities]
  );

  const availableCountries = useMemo(() => {
    const set = new Set<string>();
    for (const j of allJobs) {
      if (j.destinationCountry) set.add(j.destinationCountry);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [allJobs]);

  const filteredJobs = useMemo(
    () => filterAndSortJobs(allJobs, filters, savedIds),
    [allJobs, filters, savedIds]
  );

  const latestHomeJobs = useMemo(
    () => buildHomepageSections(allJobs).popular,
    [allJobs]
  );

  const handleNavigateTab = useCallback((tab: AppTab, accountSection?: AccountSectionIndex) => {
    setCurrentTab(tab);
    setActiveJobId(null);
    setActiveScholarshipId(null);
    if (accountSection !== undefined) {
      setAccountInitialSection(accountSection);
    }
    const targetPath = TAB_TO_PATH[tab];
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenJobSearch = useCallback(() => {
    setActiveJobId(null);
    setActiveScholarshipId(null);
    setCurrentTab('jobs');
    if (window.location.pathname !== '/jobs') {
      window.history.pushState(null, '', '/jobs');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => {
      const input = document.querySelector<HTMLInputElement>('[data-testid="jobs_search_input"]');
      input?.focus();
    }, 80);
  }, []);

  const handleOpenJobPage = useCallback((job: JobRecord) => {
    setActiveScholarshipId(null);
    setActiveJobId(job.id);
    const targetPath = `/jobs/${encodeURIComponent(job.id)}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenScholarshipPage = useCallback((scholarship: ScholarshipRecord) => {
    setActiveJobId(null);
    setActiveScholarshipId(scholarship.id);
    const targetPath = `/scholarships/${encodeURIComponent(scholarship.id)}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleBackFromJob = useCallback(() => {
    setActiveJobId(null);
    const targetPath = TAB_TO_PATH[currentTab];
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentTab]);

  const handleBackFromScholarship = useCallback(() => {
    setActiveScholarshipId(null);
    if (window.location.pathname !== '/scholarships') {
      window.history.pushState(null, '', '/scholarships');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleUpdateFilters = useCallback((patch: Partial<JobFilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setVisiblePageCount(1);
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilters(DEFAULT_JOB_FILTERS);
    setVisiblePageCount(1);
  }, []);

  const handleApplyForJob = useCallback((job: JobRecord) => {
    setApplicationContext({
      action: 'Apply Now',
      opportunityType: 'job',
      opportunityId: job.id,
      title: job.title,
      organization: job.companyName,
      country: job.destinationCountry,
      salaryOrFunding: getDisplaySalary(job.salaryLabel) ?? undefined,
    });
  }, []);

  const handleApplyForScholarship = useCallback((scholarship: ScholarshipRecord) => {
    setApplicationContext({
      action: 'Apply Now',
      opportunityType: 'scholarship',
      opportunityId: scholarship.id,
      title: scholarship.title,
      organization: scholarship.provider,
      country: scholarship.country,
      salaryOrFunding: scholarship.fundingType,
    });
  }, []);

  const handleApplyForVisa = useCallback((guide: CountryGuide) => {
    setApplicationContext({
      action: 'Apply Now',
      opportunityType: 'general',
      opportunityId: `visa_${guide.shortName.toLowerCase().replace(/\s+/g, '_')}`,
      title: `${guide.fullName} — Visa Application`,
      organization: APP_CONSTANTS.APP_NAME,
      country: guide.shortName,
      salaryOrFunding: guide.pathway,
    });
  }, []);

  const handleToggleSave = useCallback(
    (item: {
      opportunityId: string;
      opportunityType: 'job' | 'scholarship';
      title: string;
      organization: string;
      country: string;
      sourceName?: string | null;
    }) => {
      setSavedOpportunities((prev) => {
        const exists = prev.some((s) => s.opportunityId === item.opportunityId);
        const next = exists
          ? prev.filter((s) => s.opportunityId !== item.opportunityId)
          : [
              {
                id: `saved_${item.opportunityType}_${item.opportunityId}`,
                userId: 'open_guest',
                opportunityId: item.opportunityId,
                opportunityType: item.opportunityType,
                title: item.title,
                organization: item.organization,
                country: item.country,
                sourceName: item.sourceName || null,
              },
              ...prev,
            ];
        saveLocalSaved(next);
        showNotice(exists ? 'Removed from saved list.' : 'Saved to this browser.');
        return next;
      });
    },
    [showNotice]
  );

  const handleRemoveSaved = useCallback(
    (opportunityId: string) => {
      setSavedOpportunities((prev) => {
        const next = prev.filter((s) => s.opportunityId !== opportunityId);
        saveLocalSaved(next);
        return next;
      });
      showNotice('Removed from saved list.');
    },
    [showNotice]
  );

  const handleRecordedRequest = useCallback(
    (record: LocalWhatsAppRequest, applicant: ApplicantInfo) => {
      setApplicantInfo(applicant);
      saveApplicantInfo(applicant);
      setRequests((prev) => {
        const next = [record, ...prev];
        saveLocalRequests(next);
        return next;
      });
      showNotice(`Application ${record.reference} prepared for WhatsApp.`);
    },
    [showNotice]
  );

  const handleSaveAlert = useCallback(
    (label: string) => {
      const nextItem: JobAlertRecord = {
        id: createReferenceCode('AL'),
        userId: 'open_guest',
        label,
        query: filters.query || null,
        country: filters.country !== 'All' ? filters.country : null,
        category: filters.category !== 'All' ? filters.category : null,
        visaFilter: filters.visaFilter !== 'all' ? filters.visaFilter : null,
      };
      setJobAlerts((prev) => {
        const next = [nextItem, ...prev];
        saveLocalAlerts(next);
        return next;
      });
      showNotice('Search alert saved on this device.');
    },
    [filters, showNotice]
  );

  const handleDeleteAlert = useCallback(
    (alertId: string) => {
      setJobAlerts((prev) => {
        const next = prev.filter((a) => a.id !== alertId);
        saveLocalAlerts(next);
        return next;
      });
      showNotice('Alert removed.');
    },
    [showNotice]
  );

  const handleSubmitHiringEnquiry = useCallback(
    (enquiry: HiringEnquiryRecord) => {
      const reference = createReferenceCode('EMP');
      const url = buildWhatsAppUrl(
        formatWhatsAppHiringMessage({
          reference,
          ...enquiry,
        })
      );
      openExternalUrl(url);
      setShowHiringEnquiry(false);
      showNotice(`Opening WhatsApp for employer enquiry ${reference}.`);
    },
    [showNotice]
  );

  const handleSubmitReport = useCallback(
    (reason: string, details: string) => {
      if (!reportTarget) return;
      const url = buildWhatsAppUrl(
        formatWhatsAppReportMessage({
          title: reportTarget.title,
          reason,
          details,
        })
      );
      openExternalUrl(url);
      setReportTarget(null);
      showNotice('Opening WhatsApp to report this listing.');
    },
    [reportTarget, showNotice]
  );

  return (
    <div className="min-h-screen bg-[#F6F8FB] text-[#0F172A] flex flex-col">
      {/* Royal Blue Header Matching Reference (No hamburger menu) */}
      <header className="sticky top-0 z-40 bg-[#1162E8] shadow-[0_2px_10px_rgba(17,98,232,0.2)]">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 h-[60px] flex items-center justify-between gap-4">
          {/* Left: White Briefcase Icon + TimeStamp Careers Wordmark */}
          <button
            type="button"
            onClick={() => handleNavigateTab('home')}
            className="flex items-center gap-2 text-left shrink-0 cursor-pointer"
          >
            <Briefcase size={22} className="text-white shrink-0" strokeWidth={2.2} />
            <span className="font-display text-[18px] sm:text-[20px] font-bold text-white tracking-tight whitespace-nowrap">
              {APP_CONSTANTS.APP_NAME}
            </span>
          </button>

          {/* Center: Desktop Primary Navigation */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map(({ tab, label }) => {
              const active = !activeJobId && !activeScholarshipId && currentTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => handleNavigateTab(tab)}
                  className={`px-3.5 py-1.5 rounded-lg text-[13.5px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'text-white/85 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Right: Simple Clickable Search Icon */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleOpenJobSearch}
              data-testid="header_search_icon"
              aria-label="Search jobs"
              className="w-10 h-10 rounded-full hover:bg-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
            >
              <Search size={22} strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content with safe bottom clearance for fixed mobile nav */}
      <main className="flex-1 w-full pb-24 md:pb-10">
        {activeJob ? (
          <JobDetailPage
            job={activeJob}
            isSaved={savedIds.has(activeJob.id)}
            onBack={handleBackFromJob}
            onToggleSave={() =>
              handleToggleSave({
                opportunityId: activeJob.id,
                opportunityType: 'job',
                title: activeJob.title,
                organization: activeJob.companyName,
                country: activeJob.destinationCountry,
                sourceName: activeJob.sourceName,
              })
            }
            onApplyNow={() => handleApplyForJob(activeJob)}
            onReport={() => setReportTarget({ id: activeJob.id, title: activeJob.title })}
            onNotice={showNotice}
          />
        ) : activeScholarship ? (
          <ScholarshipDetailPage
            scholarship={activeScholarship}
            isSaved={savedIds.has(activeScholarship.id)}
            onBack={handleBackFromScholarship}
            onToggleSave={() =>
              handleToggleSave({
                opportunityId: activeScholarship.id,
                opportunityType: 'scholarship',
                title: activeScholarship.title,
                organization: activeScholarship.provider,
                country: activeScholarship.country,
                sourceName: activeScholarship.sourceName,
              })
            }
            onApplyNow={() => handleApplyForScholarship(activeScholarship)}
          />
        ) : currentTab === 'home' ? (
          <WelcomeHomeScreen
            latestJobs={latestHomeJobs}
            isLoadingJobs={isLoadingJobs}
            savedIds={savedIds}
            onViewAllJobs={() => handleNavigateTab('jobs')}
            onMoreDetails={handleOpenJobPage}
            onToggleSaveJob={(job) =>
              handleToggleSave({
                opportunityId: job.id,
                opportunityType: 'job',
                title: job.title,
                organization: job.companyName,
                country: job.destinationCountry,
                sourceName: job.sourceName,
              })
            }
          />
        ) : currentTab === 'jobs' ? (
          <OpportunityHubScreen
            filters={filters}
            filteredJobs={filteredJobs}
            availableCountries={availableCountries}
            isLoadingJobs={isLoadingJobs}
            visiblePageCount={visiblePageCount}
            savedIds={savedIds}
            savedCount={savedOpportunities.length}
            onUpdateFilters={handleUpdateFilters}
            onClearFilters={handleClearFilters}
            onLoadMore={() => setVisiblePageCount((c) => c + 1)}
            onMoreDetails={handleOpenJobPage}
            onToggleSaveJob={(job) =>
              handleToggleSave({
                opportunityId: job.id,
                opportunityType: 'job',
                title: job.title,
                organization: job.companyName,
                country: job.destinationCountry,
                sourceName: job.sourceName,
              })
            }
            onOpenFeeGuide={() => handleNavigateTab('account', 3)}
            onSaveAlert={handleSaveAlert}
          />
        ) : currentTab === 'scholarships' ? (
          <ScholarshipsScreen
            savedIds={savedIds}
            onToggleSave={(scholarship) =>
              handleToggleSave({
                opportunityId: scholarship.id,
                opportunityType: 'scholarship',
                title: scholarship.title,
                organization: scholarship.provider,
                country: scholarship.country,
                sourceName: scholarship.sourceName,
              })
            }
            onMoreDetails={handleOpenScholarshipPage}
          />
        ) : currentTab === 'visa' ? (
          <VisaServicesScreen onNotice={showNotice} onApplyVisa={handleApplyForVisa} />
        ) : (
          <AccountScreen
            applicantInfo={applicantInfo}
            accountInitialSection={accountInitialSection}
            savedOpportunities={savedOpportunities}
            requests={requests}
            jobAlerts={jobAlerts}
            onDeleteAlert={handleDeleteAlert}
            onRemoveSaved={handleRemoveSaved}
            onSelectSection={setAccountInitialSection}
            onOpenGeneralPayNow={() => setAccountInitialSection(3)}
            onOpenHiringEnquiry={() => setShowHiringEnquiry(true)}
            onBackToJobs={() => handleNavigateTab('jobs')}
          />
        )}
      </main>

      {/* Clean White Corporate Footer */}
      <footer className="bg-white border-t border-[#E6EAF0] pb-24 md:pb-8">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#2563EB] text-white font-display font-bold text-[13px] flex items-center justify-center">
                TS
              </span>
              <div>
                <p className="font-display text-[15px] font-bold text-[#0F172A] leading-tight">
                  {APP_CONSTANTS.APP_NAME}
                </p>
                <p className="text-[12px] text-[#64748B]">
                  International Jobs, Scholarships &amp; Visa Guidance
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-[13px] font-medium text-[#2563EB]">
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1D4ED8]"
              >
                WhatsApp
              </a>
              <a href={buildEmailUrl()} className="hover:text-[#1D4ED8]">
                Email
              </a>
              <a
                href={buildTelegramUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1D4ED8]"
              >
                Telegram
              </a>
            </div>
          </div>
          <p className="text-[12px] text-[#64748B] leading-[18px]">
            Notice: {APP_CONSTANTS.APP_NAME} provides international opportunity discovery and
            WhatsApp coordination. Visa approvals and employment offers are issued solely by
            destination governments and hiring employers.
          </p>
        </div>
      </footer>

      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[#E6EAF0] shadow-[0_-2px_12px_rgba(15,23,42,0.05)] z-40 grid grid-cols-5 h-[64px]"
      >
        {NAV_ITEMS.map(({ tab, label, icon: Icon, testId }) => {
          const active = currentTab === tab && !activeJobId && !activeScholarshipId;
          return (
            <button
              key={tab}
              type="button"
              data-testid={testId}
              onClick={() => handleNavigateTab(tab)}
              className="relative flex flex-col items-center justify-center gap-1 cursor-pointer"
            >
              <Icon
                size={21}
                strokeWidth={active ? 2.3 : 1.75}
                className={active ? 'text-[#1162E8]' : 'text-[#4F6D93]'}
              />
              <span
                className={`text-[11px] leading-tight truncate max-w-full px-1 ${
                  active ? 'font-bold text-[#1162E8]' : 'font-medium text-[#4F6D93]'
                }`}
              >
                {label}
              </span>
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 inset-x-3 h-[3px] rounded-t-full bg-[#1162E8]"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Subtle Floating WhatsApp Shortcut */}
      <a
        href={buildWhatsAppUrl()}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="whatsapp_fab"
        aria-label={`Chat with ${APP_CONSTANTS.APP_NAME} on WhatsApp`}
        className="fixed right-4 bottom-[78px] md:bottom-6 z-40 w-12 h-12 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white ring-2 ring-white shadow-[0_6px_18px_rgba(15,23,42,0.16)] flex items-center justify-center transition-transform active:scale-95"
      >
        <MessageCircle size={23} fill="currentColor" strokeWidth={1.6} />
      </a>

      {/* Toast / Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 -translate-x-1/2 bottom-[84px] md:bottom-6 z-50 max-w-[92vw] sm:max-w-md rounded-lg px-4 py-2.5 shadow-lg flex items-center gap-3 text-[13px] font-medium bg-[#0F172A] text-white"
        >
          <span className="leading-[18px]">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="opacity-75 hover:opacity-100 shrink-0 cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Application Form Window (opened by clicking APPLY NOW on a job/scholarship page) */}
      {applicationContext && (
        <ApplicationFormModal
          context={applicationContext}
          defaultApplicant={applicantInfo}
          onClose={() => setApplicationContext(null)}
          onRecorded={handleRecordedRequest}
        />
      )}

      {reportTarget && (
        <ReportListingDialog
          title={reportTarget.title}
          onDismiss={() => setReportTarget(null)}
          onSubmit={handleSubmitReport}
        />
      )}

      {showHiringEnquiry && (
        <HiringEnquirySheet
          defaultEmail={applicantInfo?.email || ''}
          defaultName={applicantInfo?.fullName || ''}
          onDismiss={() => setShowHiringEnquiry(false)}
          onSubmit={handleSubmitHiringEnquiry}
        />
      )}
    </div>
  );
}
