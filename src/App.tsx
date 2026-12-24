import { useCallback, useEffect, useState } from 'react';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { WelcomeView } from './components/WelcomeView';
import { AuthView } from './components/AuthView';
import { EmployerAuthView } from './components/EmployerAuthView';
import { EmployerDashboard } from './components/EmployerDashboard';
import { OwnerVerifyView } from './components/OwnerVerifyView';
import { OpportunityHub } from './components/OpportunityHub';
import { JobDetailModal } from './components/JobDetailModal';
import { VisaServicesView } from './components/VisaServicesView';
import { HiringEnquiryView } from './components/HiringEnquiryView';
import { SeekerDashboard } from './components/SeekerDashboard';
import { HirerDemoDashboard } from './components/HirerDemoDashboard';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { db } from './lib/firebase';
import { fetchOpportunitySummary, OpportunitySummaryResponse } from './lib/api';
import {
  CompanyDirectoryRecord,
  DiscoveryTab,
  JobRecord,
  SAMPLE_DEMO_JOBS,
  ScholarshipRecord,
} from './types';

type PublicView = 'welcome' | 'auth' | 'employer_auth' | 'jobs' | 'visa' | 'hiring' | 'verify';

function readRouteFromLocation(): {
  view: PublicView;
  mode: 'login' | 'register';
  tab: DiscoveryTab;
} {
  const path = window.location.pathname.toLowerCase();
  if (path === '/login') return { view: 'auth', mode: 'login', tab: 'jobs' };
  if (path === '/register') return { view: 'auth', mode: 'register', tab: 'jobs' };
  if (path === '/employer/login') return { view: 'employer_auth', mode: 'login', tab: 'jobs' };
  if (path === '/employer/register' || path === '/employer/auth' || path === '/employer') {
    return { view: 'employer_auth', mode: 'register', tab: 'jobs' };
  }
  if (path === '/verify') return { view: 'verify', mode: 'login', tab: 'jobs' };
  if (path === '/courses') return { view: 'jobs', mode: 'login', tab: 'jobs' };
  if (path === '/visa-jobs') return { view: 'jobs', mode: 'login', tab: 'visa' };
  if (path === '/scholarships') return { view: 'jobs', mode: 'login', tab: 'scholarships' };
  if (path === '/companies') return { view: 'jobs', mode: 'login', tab: 'companies' };
  if (path === '/internships') return { view: 'jobs', mode: 'login', tab: 'internships' };
  if (path === '/jobs') return { view: 'jobs', mode: 'login', tab: 'jobs' };
  if (path === '/visa') return { view: 'visa', mode: 'login', tab: 'jobs' };
  if (path === '/hiring') return { view: 'hiring', mode: 'login', tab: 'jobs' };
  return { view: 'welcome', mode: 'register', tab: 'jobs' };
}

function pathForRoute(view: PublicView, mode: 'login' | 'register', tab: DiscoveryTab = 'jobs'): string {
  if (view === 'auth') return mode === 'login' ? '/login' : '/register';
  if (view === 'employer_auth') return mode === 'login' ? '/employer/login' : '/employer/register';
  if (view === 'verify') return '/verify';
  if (view === 'jobs') {
    if (tab === 'jobs') return '/jobs';
    if (tab === 'visa') return '/visa-jobs';
    return `/${tab}`;
  }
  if (view === 'visa') return '/visa';
  if (view === 'hiring') return '/hiring';
  return '/';
}

function AppContent() {
  const { firebaseUser, demoUser, userRecord, platformSettings, authReady, profileError, refreshUserState, logout } = useAuth();
  const initialRoute = readRouteFromLocation();
  const [publicView, setPublicView] = useState<PublicView>(initialRoute.view);
  const [authMode, setAuthMode] = useState<'login' | 'register'>(initialRoute.mode);
  const [opportunityTab, setOpportunityTab] = useState<DiscoveryTab>(initialRoute.tab);
  const [selectedPublicJob, setSelectedPublicJob] = useState<JobRecord | null>(null);
  const [initialCategory, setInitialCategory] = useState<string>('All');
  const [initialCountry, setInitialCountry] = useState<string>('All');
  const [initialQuery, setInitialQuery] = useState<string>('');
  const [initialVisaOnly, setInitialVisaOnly] = useState<boolean>(initialRoute.tab === 'visa');

  const [jobs, setJobs] = useState<JobRecord[]>(SAMPLE_DEMO_JOBS);
  const [scholarships, setScholarships] = useState<ScholarshipRecord[]>([]);
  const [companies, setCompanies] = useState<CompanyDirectoryRecord[]>([]);
  const [summary, setSummary] = useState<OpportunitySummaryResponse | null>(null);
  const [summaryLoading, setSummaryLoading] = useState<boolean>(true);
  const [summaryError, setSummaryError] = useState<string>('');

  const navigate = useCallback(
    (view: PublicView, mode: 'login' | 'register' = authMode, tab: DiscoveryTab = opportunityTab) => {
      setAuthMode(mode);
      setOpportunityTab(tab);
      setPublicView(view);
      const nextPath = pathForRoute(view, mode, tab);
      if (view !== 'verify' && window.location.pathname !== nextPath) {
        window.history.pushState({}, '', nextPath);
      }
    },
    [authMode, opportunityTab]
  );

  useEffect(() => {
    const onPopState = () => {
      const next = readRouteFromLocation();
      setPublicView(next.view);
      setAuthMode(next.mode);
      setOpportunityTab(next.tab);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (
      (demoUser || (firebaseUser && userRecord)) &&
      ['/login', '/register', '/employer/login', '/employer/register', '/employer/auth'].includes(
        window.location.pathname.toLowerCase()
      )
    ) {
      window.history.replaceState({}, '', '/');
    }
  }, [demoUser, firebaseUser, userRecord]);

  const loadApprovedJobs = useCallback(async () => {
    try {
      const q = query(collection(db, 'jobs'), where('approvalStatus', '==', 'approved'), limit(80));
      const snap = await getDocs(q);
      const liveJobs = snap.docs.map((d) => d.data() as JobRecord);
      setJobs(liveJobs.length > 0 ? liveJobs : SAMPLE_DEMO_JOBS);
    } catch {
      setJobs(SAMPLE_DEMO_JOBS);
    }
  }, []);

  const loadPublicCollections = useCallback(async () => {
    try {
      const [sSnap, coSnap] = await Promise.all([
        getDocs(query(collection(db, 'scholarships'), where('active', '==', true), limit(50))).catch(() => null),
        getDocs(query(collection(db, 'companies'), where('verified', '==', true), limit(50))).catch(() => null),
      ]);
      if (sSnap) setScholarships(sSnap.docs.map((d) => d.data() as ScholarshipRecord));
      if (coSnap) setCompanies(coSnap.docs.map((d) => d.data() as CompanyDirectoryRecord));
    } catch {
      // Optional collections fall back to official portals & live feeds
    }
  }, []);

  const loadSummary = useCallback(async () => {
    setSummaryLoading(true);
    setSummaryError('');
    try {
      const data = await fetchOpportunitySummary();
      setSummary(data);
    } catch {
      setSummaryError('Live job counts are temporarily unavailable.');
    } finally {
      setSummaryLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadApprovedJobs();
    void loadPublicCollections();
    void loadSummary();
  }, [loadApprovedJobs, loadPublicCollections, loadSummary]);

  // Private owner verification link (never blocked by normal user dashboard redirect)
  if (publicView === 'verify') {
    return (
      <>
        <OwnerVerifyView onBack={() => navigate('welcome')} />
        <FloatingWhatsApp />
      </>
    );
  }

  if (
    !authReady ||
    (firebaseUser &&
      !userRecord &&
      !profileError &&
      publicView !== 'auth' &&
      publicView !== 'employer_auth')
  ) {
    return (
      <div className="min-h-screen bg-[#F7F5F5] flex flex-col items-center justify-center gap-3 text-[#777078]">
        <Loader2 className="w-7 h-7 animate-spin text-[#A94F68]" />
        <p className="font-display text-sm font-medium text-[#242124]">Loading Terralink Careers...</p>
      </div>
    );
  }

  if (firebaseUser && !userRecord && profileError) {
    return (
      <div className="min-h-screen bg-[#F7F5F5] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-[28px] border border-[#EBE2E2] p-6 text-center space-y-4">
          <p className="font-display text-lg font-bold text-[#242124]">Unable to load your profile</p>
          <p className="text-sm text-[#777078]">{profileError}</p>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void refreshUserState()}
              className="rounded-full bg-[#A94F68] text-white font-semibold text-sm px-6 py-2.5 cursor-pointer"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="rounded-full border border-[#EBE2E2] text-[#242124] font-semibold text-sm px-6 py-2.5 cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Real authenticated Employer Dashboard (strictly isolated & free)
  if (firebaseUser && userRecord?.role === 'employer') {
    return (
      <>
        <EmployerDashboard onJobsChanged={loadApprovedJobs} />
        <FloatingWhatsApp />
      </>
    );
  }

  // Demo Hirer Dashboard
  if (demoUser?.role === 'hirer') {
    return (
      <>
        <HirerDemoDashboard jobs={jobs} />
        <FloatingWhatsApp />
      </>
    );
  }

  // Authenticated Job Seeker Dashboard (real Firebase user or Demo Job Seeker)
  if ((firebaseUser || demoUser?.role === 'job_seeker') && userRecord) {
    return (
      <>
        <SeekerDashboard
          jobs={jobs}
          topJobs={summary?.sections.visaSponsorship?.length ? summary.sections.visaSponsorship : summary?.sections.latest}
          liveJobCount={summary?.totalActiveJobs}
          scholarships={scholarships}
          companies={companies}
          onRefreshJobs={loadApprovedJobs}
        />
        <FloatingWhatsApp />
      </>
    );
  }

  if (publicView === 'employer_auth') {
    return (
      <>
        <EmployerAuthView
          initialMode={authMode}
          onBack={() => navigate('welcome')}
          onSuccess={() => navigate('welcome')}
          onQuickEnquiry={() => navigate('hiring')}
        />
        <FloatingWhatsApp />
      </>
    );
  }

  if (publicView === 'auth') {
    return (
      <>
        <AuthView
          initialMode={authMode}
          onBack={() => navigate('welcome')}
          onSuccess={() => navigate('welcome')}
        />
        <FloatingWhatsApp />
      </>
    );
  }

  if (publicView === 'jobs') {
    return (
      <div className="min-h-screen bg-[#F7F5F5]">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EBE2E2]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => navigate('welcome')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#242124] hover:text-[#A94F68] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Terralink Careers</span>
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('employer_auth', 'register')}
                className="hidden sm:inline-flex rounded-full border border-[#EBE2E2] hover:border-[#A94F68] text-[#242124] font-semibold text-xs px-4 py-2 cursor-pointer whitespace-nowrap"
              >
                Employers (Free)
              </button>
              <button
                type="button"
                onClick={() => navigate('auth', 'login')}
                className="rounded-full bg-[#A94F68] text-white font-semibold text-xs px-5 py-2.5 cursor-pointer whitespace-nowrap"
              >
                Login
              </button>
            </div>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <OpportunityHub
            firestoreJobs={jobs}
            firestoreScholarships={scholarships}
            firestoreCompanies={companies}
            initialTab={opportunityTab}
            initialCategory={initialCategory}
            initialCountry={initialCountry}
            initialQuery={initialQuery}
            initialVisaOnly={initialVisaOnly}
            onSelectJob={setSelectedPublicJob}
            onApplyJob={(job) => setSelectedPublicJob(job)}
          />
        </main>
        <JobDetailModal
          job={selectedPublicJob}
          canApply={false}
          isSignedIn={false}
          alreadyApplied={false}
          isEmployerOrAdmin={false}
          onClose={() => setSelectedPublicJob(null)}
          onApply={async () => {}}
          onRedirectToPayment={() => {}}
          onRedirectToAuth={() => {
            setSelectedPublicJob(null);
            navigate('auth', 'register');
          }}
        />
        <FloatingWhatsApp />
      </div>
    );
  }

  if (publicView === 'visa') {
    return (
      <div className="min-h-screen bg-[#F7F5F5]">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EBE2E2]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => navigate('welcome')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#242124] hover:text-[#A94F68] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Terralink Careers</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('auth', 'register')}
              className="rounded-full bg-[#A94F68] text-white font-semibold text-xs px-5 py-2.5 cursor-pointer whitespace-nowrap"
            >
              Get Started
            </button>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <VisaServicesView onOpenSupport={() => navigate('hiring')} />
        </main>
        <FloatingWhatsApp />
      </div>
    );
  }

  if (publicView === 'hiring') {
    return (
      <div className="min-h-screen bg-[#F7F5F5]">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EBE2E2]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => navigate('welcome')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#242124] hover:text-[#A94F68] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Terralink Careers</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('employer_auth', 'register')}
              className="rounded-full bg-[#242124] text-white font-semibold text-xs px-5 py-2.5 cursor-pointer whitespace-nowrap"
            >
              Employer Portal (Free)
            </button>
          </div>
        </header>
        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <HiringEnquiryView />
        </main>
        <FloatingWhatsApp />
      </div>
    );
  }

  return (
    <>
      <WelcomeView
        settings={platformSettings}
        sampleJobs={jobs}
        summary={summary}
        summaryLoading={summaryLoading}
        summaryError={summaryError}
        onRetrySummary={() => void loadSummary()}
        scholarships={scholarships}
        onStartJobSeeker={(mode = 'register') => navigate('auth', mode)}
        onOpenEmployerAuth={(mode = 'register') => navigate('employer_auth', mode)}
        onContactHiring={() => navigate('hiring')}
        onBrowseJobs={(cat, ctry, tab = 'jobs', q, visaOnly) => {
          setInitialCategory(cat || 'All');
          setInitialCountry(ctry || 'All');
          setInitialQuery(q || '');
          setInitialVisaOnly(Boolean(visaOnly || tab === 'visa'));
          navigate('jobs', authMode, tab);
        }}
        onOpenVisa={() => navigate('visa')}
        onSelectJob={setSelectedPublicJob}
      />
      <JobDetailModal
        job={selectedPublicJob}
        canApply={false}
        isSignedIn={false}
        alreadyApplied={false}
        isEmployerOrAdmin={false}
        onClose={() => setSelectedPublicJob(null)}
        onApply={async () => {}}
        onRedirectToPayment={() => {}}
        onRedirectToAuth={() => {
          setSelectedPublicJob(null);
          navigate('auth', 'register');
        }}
      />
      <FloatingWhatsApp />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ErrorBoundary>
  );
}
