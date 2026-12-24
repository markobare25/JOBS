import { useCallback, useEffect, useState } from 'react';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { WelcomeView } from './components/WelcomeView';
import { AuthView } from './components/AuthView';
import { JobsMarketplace } from './components/JobsMarketplace';
import { JobDetailModal } from './components/JobDetailModal';
import { VisaServicesView } from './components/VisaServicesView';
import { HiringEnquiryView } from './components/HiringEnquiryView';
import { SeekerDashboard } from './components/SeekerDashboard';
import { HirerDemoDashboard } from './components/HirerDemoDashboard';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { db } from './lib/firebase';
import { JobRecord, SAMPLE_DEMO_JOBS } from './types';

type PublicView = 'welcome' | 'auth' | 'jobs' | 'visa' | 'hiring';

function readRouteFromLocation(): { view: PublicView; mode: 'login' | 'register' } {
  const path = window.location.pathname.toLowerCase();
  if (path === '/login') return { view: 'auth', mode: 'login' };
  if (path === '/register') return { view: 'auth', mode: 'register' };
  if (path === '/jobs') return { view: 'jobs', mode: 'login' };
  if (path === '/visa') return { view: 'visa', mode: 'login' };
  if (path === '/hiring') return { view: 'hiring', mode: 'login' };
  return { view: 'welcome', mode: 'register' };
}

function pathForRoute(view: PublicView, mode: 'login' | 'register'): string {
  if (view === 'auth') return mode === 'login' ? '/login' : '/register';
  if (view === 'jobs') return '/jobs';
  if (view === 'visa') return '/visa';
  if (view === 'hiring') return '/hiring';
  return '/';
}

function AppContent() {
  const { firebaseUser, demoUser, userRecord, platformSettings, authReady, profileError, refreshUserState, logout } = useAuth();
  const initialRoute = readRouteFromLocation();
  const [publicView, setPublicView] = useState<PublicView>(initialRoute.view);
  const [authMode, setAuthMode] = useState<'login' | 'register'>(initialRoute.mode);
  const [selectedPublicJob, setSelectedPublicJob] = useState<JobRecord | null>(null);
  const [initialCategory, setInitialCategory] = useState<string>('All');
  const [initialCountry, setInitialCountry] = useState<string>('All');
  const [jobs, setJobs] = useState<JobRecord[]>(SAMPLE_DEMO_JOBS);

  const navigate = useCallback((view: PublicView, mode: 'login' | 'register' = authMode) => {
    setAuthMode(mode);
    setPublicView(view);
    const nextPath = pathForRoute(view, mode);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
  }, [authMode]);

  useEffect(() => {
    const onPopState = () => {
      const next = readRouteFromLocation();
      setPublicView(next.view);
      setAuthMode(next.mode);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (
      (demoUser || (firebaseUser && userRecord)) &&
      (window.location.pathname === '/login' || window.location.pathname === '/register')
    ) {
      window.history.replaceState({}, '', '/');
    }
  }, [demoUser, firebaseUser, userRecord]);

  const loadApprovedJobs = useCallback(async () => {
    try {
      const q = query(collection(db, 'jobs'), where('approvalStatus', '==', 'approved'), limit(60));
      const snap = await getDocs(q);
      const liveJobs = snap.docs.map((d) => d.data() as JobRecord);
      setJobs(liveJobs.length > 0 ? liveJobs : SAMPLE_DEMO_JOBS);
    } catch {
      setJobs(SAMPLE_DEMO_JOBS);
    }
  }, []);

  useEffect(() => {
    void loadApprovedJobs();
  }, [loadApprovedJobs]);

  if (!authReady || (firebaseUser && !userRecord && !profileError && publicView !== 'auth')) {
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
        <SeekerDashboard jobs={jobs} onRefreshJobs={loadApprovedJobs} />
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
            <button
              type="button"
              onClick={() => navigate('auth', 'login')}
              className="rounded-full bg-[#A94F68] text-white font-semibold text-xs px-5 py-2.5 cursor-pointer whitespace-nowrap"
            >
              Login
            </button>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <JobsMarketplace
            jobs={jobs}
            onSelectJob={setSelectedPublicJob}
            initialCategory={initialCategory}
            initialCountry={initialCountry}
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
          <VisaServicesView
            onOpenSupport={() => navigate('hiring')}
          />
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
              onClick={() => navigate('auth', 'login')}
              className="rounded-full bg-[#A94F68] text-white font-semibold text-xs px-5 py-2.5 cursor-pointer whitespace-nowrap"
            >
              Login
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
        onStartJobSeeker={(mode = 'register') => navigate('auth', mode)}
        onContactHiring={() => navigate('hiring')}
        onBrowseJobs={(cat, ctry) => {
          setInitialCategory(cat || 'All');
          setInitialCountry(ctry || 'All');
          navigate('jobs');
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
