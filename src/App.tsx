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
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { db } from './lib/firebase';
import { JobRecord, SAMPLE_DEMO_JOBS } from './types';

type PublicView = 'welcome' | 'auth' | 'jobs' | 'visa' | 'hiring';

function AppContent() {
  const { firebaseUser, userRecord, platformSettings, authReady } = useAuth();
  const [publicView, setPublicView] = useState<PublicView>('welcome');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [selectedPublicJob, setSelectedPublicJob] = useState<JobRecord | null>(null);
  const [initialCategory, setInitialCategory] = useState<string>('All');
  const [initialCountry, setInitialCountry] = useState<string>('All');
  const [jobs, setJobs] = useState<JobRecord[]>(SAMPLE_DEMO_JOBS);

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

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F7F5F5] flex flex-col items-center justify-center gap-3 text-[#777078]">
        <Loader2 className="w-7 h-7 animate-spin text-[#A94F68]" />
        <p className="font-display text-sm font-medium text-[#242124]">Loading Terralink Careers...</p>
      </div>
    );
  }

  // Authenticated Job Seeker Dashboard (No Admin Dashboard, No Employer Portal)
  if (firebaseUser && userRecord) {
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
          onBack={() => setPublicView('welcome')}
          onSuccess={() => setPublicView('welcome')}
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
              onClick={() => setPublicView('welcome')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#242124] hover:text-[#A94F68] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Terralink Careers</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setPublicView('auth');
              }}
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
            setAuthMode('register');
            setPublicView('auth');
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
              onClick={() => setPublicView('welcome')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#242124] hover:text-[#A94F68] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Terralink Careers</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setPublicView('auth');
              }}
              className="rounded-full bg-[#A94F68] text-white font-semibold text-xs px-5 py-2.5 cursor-pointer whitespace-nowrap"
            >
              Get Started
            </button>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <VisaServicesView
            onOpenSupport={() => setPublicView('hiring')}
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
              onClick={() => setPublicView('welcome')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#242124] hover:text-[#A94F68] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Terralink Careers</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setPublicView('auth');
              }}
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
        onStartJobSeeker={(mode = 'register') => {
          setAuthMode(mode);
          setPublicView('auth');
        }}
        onContactHiring={() => setPublicView('hiring')}
        onBrowseJobs={(cat, ctry) => {
          setInitialCategory(cat || 'All');
          setInitialCountry(ctry || 'All');
          setPublicView('jobs');
        }}
        onOpenVisa={() => setPublicView('visa')}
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
          setAuthMode('register');
          setPublicView('auth');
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
