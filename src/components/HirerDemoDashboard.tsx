import React, { useState } from 'react';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Globe2,
  Home,
  LogOut,
  Plus,
  Users,
} from 'lucide-react';
import { DESTINATION_COUNTRIES, JOB_CATEGORIES, JobRecord } from '../types';
import { useAuth } from '../context/AuthContext';
import { JobCard } from './JobCard';

type HirerTab = 'overview' | 'listings' | 'candidates' | 'post';

interface DemoCandidate {
  id: string;
  fullName: string;
  country: string;
  roleTitle: string;
  experience: string;
  destination: string;
  status: 'new' | 'shortlisted' | 'interview';
}

const INITIAL_DEMO_CANDIDATES: DemoCandidate[] = [
  {
    id: 'cand-01',
    fullName: 'Maxx Roy',
    country: 'Kenya',
    roleTitle: 'Registered General Nurse',
    experience: '3–5 years',
    destination: 'United Kingdom',
    status: 'shortlisted',
  },
  {
    id: 'cand-02',
    fullName: 'Chidinma Okafor',
    country: 'Nigeria',
    roleTitle: 'Guest Services Supervisor',
    experience: '3–5 years',
    destination: 'Canada',
    status: 'new',
  },
  {
    id: 'cand-03',
    fullName: 'Samuel Mensah',
    country: 'Ghana',
    roleTitle: 'Commercial Delivery Driver',
    experience: '1–3 years',
    destination: 'Germany',
    status: 'interview',
  },
  {
    id: 'cand-04',
    fullName: 'Grace Nsubuga',
    country: 'Uganda',
    roleTitle: 'Senior Care Assistant',
    experience: '1–3 years',
    destination: 'Ireland',
    status: 'new',
  },
];

interface HirerDemoDashboardProps {
  jobs: JobRecord[];
}

export function HirerDemoDashboard({ jobs }: HirerDemoDashboardProps) {
  const { demoUser, logout } = useAuth();
  const [tab, setTab] = useState<HirerTab>('overview');
  const [listings, setListings] = useState<JobRecord[]>(jobs);
  const [candidates, setCandidates] = useState<DemoCandidate[]>(INITIAL_DEMO_CANDIDATES);
  const [feedback, setFeedback] = useState('');

  // Draft vacancy form (kept locally in demo mode)
  const [title, setTitle] = useState('');
  const [destination, setDestination] = useState(DESTINATION_COUNTRIES[0]);
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState(JOB_CATEGORIES[0]);
  const [salaryLabel, setSalaryLabel] = useState('');
  const [summary, setSummary] = useState('');

  const updateCandidateStatus = (id: string, status: DemoCandidate['status']) => {
    setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    setFeedback('Candidate status updated in this demo session.');
  };

  const handlePostDemoJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !location.trim() || !summary.trim()) return;
    const newJob: JobRecord = {
      id: `demo-job-${Date.now().toString(36)}`,
      employerId: demoUser?.id || 'demo-hirer-001',
      title: title.trim(),
      companyName: demoUser?.company || 'Terralink Careers',
      destinationCountry: destination,
      location: location.trim(),
      category,
      salaryLabel: salaryLabel.trim() || 'Competitive package',
      currency: 'USD',
      employmentType: 'Full-time',
      vacancies: 2,
      experienceLevel: '1–3 years',
      shortDescription: summary.trim(),
      description: summary.trim(),
      deadline: '2027-06-30',
      visaSponsorship: true,
      relocationAssistance: true,
      verifiedEmployer: false,
      isSample: true,
      featured: false,
      approvalStatus: 'approved',
      tintKey: 'lavender',
      imageKey: 'healthcare',
    };
    setListings((prev) => [newJob, ...prev]);
    setTitle('');
    setLocation('');
    setSalaryLabel('');
    setSummary('');
    setFeedback(`Demo listing "${newJob.title}" added for this preview session.`);
    setTab('listings');
  };

  const shortlistedCount = candidates.filter((c) => c.status !== 'new').length;

  return (
    <div className="min-h-screen bg-[#F7F5F5] pb-24 md:pb-12">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EBE2E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => setTab('overview')}
            className="font-display text-lg font-bold text-[#242124] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Terralink Careers
          </button>

          <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-[#777078]">
            {(
              [
                ['overview', 'Overview'],
                ['listings', 'Listings'],
                ['candidates', 'Candidates'],
                ['post', 'Post a Job'],
              ] as [HirerTab, string][]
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
            <span className="hidden sm:inline-flex items-center rounded-full bg-[#F1DCE8] text-[#A94F68] font-semibold text-xs px-3.5 py-1.5">
              Demo Hirer
            </span>
            <button
              type="button"
              onClick={() => void logout()}
              aria-label="Log out"
              className="inline-flex items-center gap-1.5 h-10 rounded-full border border-[#EBE2E2] hover:bg-[#FCF9FA] px-3.5 text-xs font-semibold text-[#777078] hover:text-[#242124] cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {feedback && (
          <div className="bg-[#E9EED8] rounded-2xl px-4 py-3 text-sm text-[#354624] flex items-center justify-between gap-3">
            <span>{feedback}</span>
            <button type="button" onClick={() => setFeedback('')} className="text-xs font-bold cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {tab === 'overview' && (
          <div className="space-y-8">
            <section className="bg-[#EBE2E2] rounded-[28px] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-[#A94F68]">
                  {demoUser?.country || 'Kenya'}
                  <span aria-hidden="true"> · </span>
                  Hirer Dashboard (Demo Preview)
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#242124]">
                  Hello, {demoUser?.fullName || 'Hiring Team'}
                </h1>
                <p className="text-base text-[#5E575D]">
                  {demoUser?.company || 'Terralink Careers'} · {demoUser?.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTab('post')}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-sm px-6 py-3.5 transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                Post a Role
              </button>
            </section>

            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatTile
                title="Active Listings"
                subtitle={`${listings.length} roles`}
                tint="bg-[#F1DCE8]"
                icon={<Briefcase className="w-5 h-5 text-[#A94F68]" />}
                onClick={() => setTab('listings')}
              />
              <StatTile
                title="Candidate Pipeline"
                subtitle={`${candidates.length} sample applicants`}
                tint="bg-[#DDE0F2]"
                icon={<Users className="w-5 h-5 text-[#3E456B]" />}
                onClick={() => setTab('candidates')}
              />
              <StatTile
                title="Shortlisted"
                subtitle={`${shortlistedCount} reviewed`}
                tint="bg-[#E9EED8]"
                icon={<CheckCircle2 className="w-5 h-5 text-[#354624]" />}
                onClick={() => setTab('candidates')}
              />
              <StatTile
                title="Company Profile"
                subtitle={demoUser?.company || 'Terralink Careers'}
                tint="bg-[#ECE3DF]"
                icon={<Building2 className="w-5 h-5 text-[#7B4B55]" />}
                onClick={() => setTab('overview')}
              />
            </section>

            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-[#242124]">Recent Listings</h2>
                <button
                  type="button"
                  onClick={() => setTab('listings')}
                  className="text-sm font-semibold text-[#A94F68] cursor-pointer"
                >
                  Show All &gt;
                </button>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {listings.slice(0, 4).map((job) => (
                  <JobCard key={job.id} job={job} onOpen={() => setTab('listings')} compact />
                ))}
              </div>
            </section>
          </div>
        )}

        {tab === 'listings' && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold text-[#242124]">Job Listings</h2>
              <button
                type="button"
                onClick={() => setTab('post')}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-xs px-5 py-2.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Demo Role
              </button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {listings.map((job) => (
                <JobCard key={job.id} job={job} onOpen={() => {}} />
              ))}
            </div>
          </section>
        )}

        {tab === 'candidates' && (
          <section className="space-y-5">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#242124]">Candidate Pipeline</h2>
              <p className="text-sm text-[#777078] mt-1">
                Preview sample applicants in this demo session. Actions remain local and do not modify the live database.
              </p>
            </div>
            <div className="grid gap-4">
              {candidates.map((cand) => (
                <article
                  key={cand.id}
                  className="bg-white rounded-[24px] border border-[#EBE2E2] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-xs text-[#777078] inline-flex items-center gap-1.5">
                      <Globe2 className="w-3.5 h-3.5 text-[#A94F68]" />
                      {cand.country} → {cand.destination} · {cand.experience}
                    </p>
                    <h3 className="font-display text-lg font-semibold text-[#242124]">{cand.fullName}</h3>
                    <p className="text-sm text-[#554F56]">{cand.roleTitle}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {(['new', 'shortlisted', 'interview'] as DemoCandidate['status'][]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => updateCandidateStatus(cand.id, st)}
                        className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                          cand.status === st
                            ? 'bg-[#A94F68] text-white'
                            : 'bg-[#F7F5F5] text-[#554F56] hover:bg-[#EBE2E2]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {tab === 'post' && (
          <form
            onSubmit={handlePostDemoJob}
            className="max-w-2xl bg-white rounded-[28px] border border-[#EBE2E2] p-6 sm:p-8 space-y-4"
          >
            <h2 className="font-display text-2xl font-bold text-[#242124]">Post a Demo Role</h2>
            <p className="text-sm text-[#777078]">
              Add a draft vacancy to preview how roles appear across the dashboard in Demo Mode.
            </p>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#242124]">Job title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Care Assistant"
                className="w-full h-12 rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white px-4 text-sm outline-none"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-[#242124]">Destination country</label>
                <select
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full h-12 rounded-2xl bg-[#F7F5F5] px-4 text-sm outline-none focus:border-[#A94F68] border border-transparent"
                >
                  {DESTINATION_COUNTRIES.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-[#242124]">City / location</label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Manchester, UK"
                  className="w-full h-12 rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white px-4 text-sm outline-none"
                />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-[#242124]">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-12 rounded-2xl bg-[#F7F5F5] px-4 text-sm outline-none focus:border-[#A94F68] border border-transparent"
                >
                  {JOB_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-[#242124]">Salary range</label>
                <input
                  type="text"
                  value={salaryLabel}
                  onChange={(e) => setSalaryLabel(e.target.value)}
                  placeholder="e.g., £28,000 – £32,000 / yr"
                  className="w-full h-12 rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white px-4 text-sm outline-none"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#242124]">Short summary</label>
              <textarea
                rows={3}
                required
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Briefly describe the role, shifts, and sponsorship support..."
                className="w-full rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white p-4 text-sm outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full h-12 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-sm cursor-pointer"
            >
              Publish Demo Listing
            </button>
          </form>
        )}
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EBE2E2] grid grid-cols-4 h-16 pb-safe">
        {(
          [
            ['overview', 'Overview', Home],
            ['listings', 'Listings', Briefcase],
            ['candidates', 'Candidates', Users],
            ['post', 'Post Role', Plus],
          ] as [HirerTab, string, React.ElementType][]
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
    </div>
  );
}

function StatTile({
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
