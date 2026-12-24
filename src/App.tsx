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
import { SeekerDashboard } from './components/SeekerDashboard';
import { EmployerDashboard } from './components/EmployerDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { db } from './lib/firebase';
import { JobRecord, SAMPLE_DEMO_JOBS } from './types';

type PublicView = 'welcome' | 'auth' | 'jobs' | 'visa';

function AppContent() {
  const { firebaseUser, userRecord, platformSettings, authReady, isAdmin } = useAuth();
  const [publicView, setPublicView] = useState<PublicView>('welcome');
  const [authRole, setAuthRole] = useState<'job_seeker' | 'employer'>('job_seeker');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [selectedPublicJob, setSelectedPublicJob] = useState<JobRecord | null>(null);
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

  // Authenticated role-based routing (never allows role switching via URL)
  if (firebaseUser && userRecord) {
    if (isAdmin) {
      return <AdminDashboard onRefreshPublicJobs={loadApprovedJobs} />;
    }
    if (userRecord.role === 'employer') {
      return <EmployerDashboard onRefreshPublicJobs={loadApprovedJobs} />;
    }
    return <SeekerDashboard jobs={jobs} onRefreshJobs={loadApprovedJobs} />;
  }

  if (publicView === 'auth') {
    return (
      <AuthView
        initialRole={authRole}
        initialMode={authMode}
        onBack={() => setPublicView('welcome')}
        onSuccess={() => setPublicView('welcome')}
      />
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
                setAuthRole('job_seeker');
                setAuthMode('login');
                setPublicView('auth');
              }}
              className="rounded-full bg-[#A94F68] text-white font-semibold text-xs px-5 py-2.5 cursor-pointer whitespace-nowrap"
            >
              Sign In
            </button>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <JobsMarketplace jobs={jobs} onSelectJob={setSelectedPublicJob} />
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
            setAuthRole('job_seeker');
            setAuthMode('register');
            setPublicView('auth');
          }}
        />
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
                setAuthRole('job_seeker');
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
            onOpenSupport={() => {
              setAuthRole('job_seeker');
              setAuthMode('login');
              setPublicView('auth');
            }}
          />
        </main>
      </div>
    );
  }

  return (
    <>
      <WelcomeView
        settings={platformSettings}
        sampleJobs={jobs}
        onSelectRole={(role, mode = 'register') => {
          setAuthRole(role);
          setAuthMode(mode);
          setPublicView('auth');
        }}
        onBrowseJobs={() => setPublicView('jobs')}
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
          setAuthRole('job_seeker');
          setAuthMode('register');
          setPublicView('auth');
        }}
      />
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
