import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  Compass,
  Globe2,
  HeartPulse,
  Mail,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  Truck,
  UserRound,
  UtensilsCrossed,
  Wrench,
  X,
} from 'lucide-react';
import {
  APP_IMAGES,
  CONTACT_CONFIG,
  DESTINATION_INFO,
  DiscoveryTab,
  INTERNATIONAL_COUNTRIES,
  JobRecord,
  OFFICIAL_SCHOLARSHIP_PORTALS,
  PlatformSettings,
  ScholarshipRecord,
} from '../types';
import {
  filterAndSortJobs,
  JobDatabaseSections,
  StaticJobDatasetStats,
} from '../lib/jobDatabase';
import { assignUniqueFeaturedImages, AssignedFeaturedJob } from '../lib/featuredImages';
import { SafeImage } from './ImageCard';
import { JobCard } from './JobCard';

interface WelcomeViewProps {
  settings: PlatformSettings;
  stats: StaticJobDatasetStats;
  sections: JobDatabaseSections;
  allJobs?: JobRecord[];
  jobsLoading?: boolean;
  scholarships?: ScholarshipRecord[];
  onStartJobSeeker: (mode?: 'login' | 'register') => void;
  onOpenEmployerAuth: (mode?: 'login' | 'register') => void;
  onContactHiring: () => void;
  onBrowseJobs: (opts?: {
    category?: string;
    country?: string;
    tab?: DiscoveryTab;
    searchQuery?: string;
    visaOnly?: boolean;
    workMode?: string;
    experience?: string;
  }) => void;
  onOpenVisa: () => void;
  onSelectJob: (job: JobRecord) => void;
  onSelectScholarship?: (scholarship: ScholarshipRecord) => void;
}

const POPULAR_CATEGORIES = [
  { name: 'Healthcare and Medical', icon: HeartPulse, tint: 'bg-[#F1DCE8]' },
  { name: 'Cleaning and General Labour', icon: ShieldCheck, tint: 'bg-[#DDE0F2]' },
  { name: 'Driving', icon: Truck, tint: 'bg-[#E9EED8]' },
  { name: 'Hotels and Restaurants', icon: UtensilsCrossed, tint: 'bg-[#ECE3DF]' },
  { name: 'Warehouse and Factory', icon: Briefcase, tint: 'bg-[#F1DCE8]' },
  { name: 'Skilled Trades', icon: Wrench, tint: 'bg-[#DDE0F2]' },
];

const HOW_IT_WORKS = [
  { step: '01', title: 'Create Account', text: 'Register with your country code and email.' },
  { step: '02', title: 'Complete Profile', text: 'Add qualifications, experience, languages, and CV.' },
  { step: '03', title: 'Activate Access', text: 'One-time USD 10 agency fee in your local currency.' },
  { step: '04', title: 'Apply & Track', text: 'Submit all job and scholarship applications directly on Terralink Careers.' },
];

export function WelcomeView({
  settings,
  stats,
  sections,
  allJobs = [],
  jobsLoading = false,
  scholarships = [],
  onStartJobSeeker,
  onOpenEmployerAuth,
  onContactHiring,
  onBrowseJobs,
  onOpenVisa,
  onSelectJob,
  onSelectScholarship,
}: WelcomeViewProps) {
  const [heroQuery, setHeroQuery] = useState('');
  const [heroCountry, setHeroCountry] = useState('All');

  const isLiveSearching = heroQuery.trim().length > 0 || heroCountry !== 'All';
  const liveSearchResults = useMemo(() => {
    if (!isLiveSearching) return [];
    return filterAndSortJobs(allJobs, {
      q: heroQuery,
      country: heroCountry,
      sort: 'newest',
    });
  }, [allJobs, heroQuery, heroCountry, isLiveSearching]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onBrowseJobs({
      country: heroCountry !== 'All' ? heroCountry : undefined,
      tab: 'jobs',
      searchQuery: heroQuery.trim() || undefined,
    });
  };

  const liveStats = [
    { label: 'Jobs Available', value: stats.totalJobs.toLocaleString() },
    { label: 'Visa Sponsorship', value: stats.totalVisaSponsored.toLocaleString() },
    { label: 'Countries Represented', value: `${stats.totalCountries}` },
    { label: 'Casual & Skilled', value: stats.totalCasualJobs.toLocaleString() },
    { label: 'Professional Roles', value: stats.totalProfessionalJobs.toLocaleString() },
    { label: 'Remote Jobs', value: stats.totalRemoteJobs.toLocaleString() },
  ];

  const allScholarships = [...scholarships.filter((s) => s.active), ...OFFICIAL_SCHOLARSHIP_PORTALS].slice(0, 6);
  const featuredPopularJobs = assignUniqueFeaturedImages(sections.popular, 8);

  return (
    <div id="home" className="min-h-screen bg-[#F7F5F5]">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EBE2E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#home"
            className="font-display text-lg font-bold tracking-tight text-[#242124] whitespace-nowrap shrink-0"
          >
            Terralink Careers
          </a>

          <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-[#777078]">
            <button
              type="button"
              onClick={() => onBrowseJobs({ tab: 'jobs' })}
              className="hover:text-[#A94F68] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Jobs
            </button>
            <button
              type="button"
              onClick={() => onBrowseJobs({ tab: 'visa', visaOnly: true })}
              className="hover:text-[#A94F68] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Visa Sponsorship
            </button>
            <button
              type="button"
              onClick={() => onBrowseJobs({ tab: 'internships' })}
              className="hover:text-[#A94F68] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Internships
            </button>
            <button
              type="button"
              onClick={() => onBrowseJobs({ tab: 'companies' })}
              className="hover:text-[#A94F68] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Companies
            </button>
            <button
              type="button"
              onClick={() => onBrowseJobs({ tab: 'scholarships' })}
              className="hover:text-[#A94F68] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Scholarships
            </button>
          </nav>

          <button
            type="button"
            onClick={() => onStartJobSeeker('login')}
            className="rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-xs sm:text-sm px-5 py-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Login
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-12 sm:space-y-14">
        {/* Hero section */}
        <section className="grid lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-[#EBE2E2] rounded-[28px] p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
            <div className="space-y-3">
              <p className="text-sm font-semibold text-[#A94F68]">Terralink Careers</p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#242124] leading-[1.12] text-balance">
                {settings.heroHeading || 'Your Career. Your Future.'}
              </h1>
              <p className="text-base sm:text-lg text-[#554F56] max-w-xl leading-relaxed">
                Explore verified international, casual, skilled, professional, and remote job opportunities across the globe.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => onStartJobSeeker('register')}
                className="group text-left bg-white rounded-[24px] p-5 sm:p-6 shadow-sm hover:shadow-md transition-all border border-white hover:border-[#D9BFC2] flex flex-col justify-between gap-5 cursor-pointer"
              >
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#F1DCE8] text-[#A94F68] flex items-center justify-center">
                    <UserRound className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#242124]">
                      I&apos;m looking for a job
                    </h2>
                    <p className="text-sm text-[#777078] mt-1">
                      Create your profile and apply to international vacancies.
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center justify-between gap-2 w-full rounded-full bg-[#A94F68] group-hover:bg-[#8D3E54] text-white font-semibold text-sm px-5 py-3 transition-colors whitespace-nowrap">
                  <span>Continue as Job Seeker</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenEmployerAuth('register')}
                className="group text-left bg-white rounded-[24px] p-5 sm:p-6 shadow-sm hover:shadow-md transition-all border border-white hover:border-[#D9BFC2] flex flex-col justify-between gap-5 cursor-pointer"
              >
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#DDE0F2] text-[#3E456B] flex items-center justify-center">
                    <Briefcase className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#242124]">
                      Hiring Team
                    </h2>
                    <p className="text-sm text-[#777078] mt-1">
                      Create a free employer account, verify your company, and post vacancies.
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center justify-between gap-2 w-full rounded-full bg-[#242124] group-hover:bg-[#3A353A] text-white font-semibold text-sm px-5 py-3 transition-colors whitespace-nowrap">
                  <span>Employer Portal (Free)</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-[28px] overflow-hidden bg-[#ECE3DF] relative min-h-[260px] lg:min-h-full">
            <SafeImage
              imageKey="hero"
              src={APP_IMAGES.hero}
              alt="Professionals at an international career hub"
              className="w-full h-full"
              imgClassName="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-6 text-white">
              <p className="font-display text-lg font-semibold">Global Opportunities</p>
              <p className="text-sm text-white/90 mt-0.5">
                Connecting candidates to real employers across Africa, Europe, North America, the Middle East, and Asia-Pacific.
              </p>
            </div>
          </div>
        </section>

        {/* Main Search Bar */}
        <section className="bg-white rounded-[28px] border border-[#EBE2E2] p-5 sm:p-6 shadow-sm space-y-5">
          <form onSubmit={handleHeroSearch} className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
            <div className="flex-1 flex items-center gap-2.5 h-12 rounded-full bg-[#F7F5F5] px-5">
              <Search className="w-4 h-4 text-[#A94F68] shrink-0" />
              <input
                type="search"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder="Search jobs, companies or keywords"
                className="flex-1 min-w-0 bg-transparent text-sm text-[#242124] placeholder:text-[#777078] outline-none"
              />
              {heroQuery && (
                <button
                  type="button"
                  onClick={() => setHeroQuery('')}
                  aria-label="Clear search"
                  className="text-[#777078] hover:text-[#242124] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <select
              value={heroCountry}
              onChange={(e) => setHeroCountry(e.target.value)}
              aria-label="Filter by country"
              className="h-12 rounded-full bg-[#F7F5F5] px-5 text-sm font-medium text-[#242124] outline-none lg:w-56"
            >
              <option value="All">All Countries</option>
              {INTERNATIONAL_COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="h-12 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-sm px-7 whitespace-nowrap cursor-pointer"
            >
              Search Jobs
            </button>
            <button
              type="button"
              onClick={() =>
                onBrowseJobs({
                  tab: 'visa',
                  visaOnly: true,
                  country: heroCountry !== 'All' ? heroCountry : undefined,
                  searchQuery: heroQuery.trim() || undefined,
                })
              }
              className="h-12 rounded-full bg-[#E9EED8] hover:bg-[#DCE4C5] text-[#354624] font-semibold text-sm px-5 whitespace-nowrap inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Globe2 className="w-4 h-4" />
              Visa Sponsorship Jobs
            </button>
          </form>

          {isLiveSearching && (
            <div className="pt-4 border-t border-[#EBE2E2] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-[#5E575D]">
                  <span className="font-bold text-[#242124] tabular-nums">
                    {liveSearchResults.length.toLocaleString()}
                  </span>{' '}
                  matching {liveSearchResults.length === 1 ? 'job' : 'jobs'}
                  {heroQuery.trim() ? ` for "${heroQuery.trim()}"` : ''}
                  {heroCountry !== 'All' ? ` in ${heroCountry}` : ''}
                </p>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setHeroQuery('');
                      setHeroCountry('All');
                    }}
                    className="text-xs font-semibold text-[#777078] hover:text-[#242124] cursor-pointer"
                  >
                    Clear
                  </button>
                  {liveSearchResults.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        onBrowseJobs({
                          country: heroCountry !== 'All' ? heroCountry : undefined,
                          tab: 'jobs',
                          searchQuery: heroQuery.trim() || undefined,
                        })
                      }
                      className="text-xs font-semibold text-[#A94F68] hover:text-[#8D3E54] cursor-pointer"
                    >
                      View all results &gt;
                    </button>
                  )}
                </div>
              </div>

              {liveSearchResults.length === 0 ? (
                <p className="text-sm text-[#777078] py-4 text-center">
                  No matching jobs found. Try another keyword or clear the country filter.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {liveSearchResults.slice(0, 8).map((job) => (
                    <JobCard
                      key={`live-${job.id}`}
                      job={job}
                      onOpen={onSelectJob}
                      compact
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Real Database Counts */}
        <section className="space-y-2">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {liveStats.map((stat) => (
              <div
                key={stat.label}
                className="bg-white rounded-[22px] border border-[#EBE2E2] p-4 sm:p-5 text-center shadow-sm"
              >
                <p className="font-display text-2xl sm:text-3xl font-bold text-[#A94F68] tabular-nums leading-none">
                  {jobsLoading && stats.totalJobs === 0 ? '—' : stat.value}
                </p>
                <p className="text-[11px] sm:text-xs font-semibold text-[#5E575D] mt-2">{stat.label}</p>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-center text-[#777078]">
            Actual counts from the pre-populated Terralink Careers job database (employer postings + sourced official career boards).
          </p>
        </section>

        {/* POPULAR JOB OPPORTUNITIES — ONLY section using unique AI-generated featured images */}
        <section id="popular-jobs" className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#242124]">
                Popular Job Opportunities
              </h2>
              <p className="text-sm text-[#777078] mt-1">
                High-demand healthcare, nursing, caregiving, casual labour, driving, warehouse, hospitality, and skilled trade roles.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onBrowseJobs({ tab: 'jobs' })}
              className="text-sm font-semibold text-[#A94F68] hover:text-[#8D3E54] whitespace-nowrap shrink-0 cursor-pointer"
            >
              View All Jobs &gt;
            </button>
          </div>
          {jobsLoading && featuredPopularJobs.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-white rounded-[22px] p-4 space-y-3 animate-pulse border border-[#EBE2E2]">
                  <div className="aspect-[16/9] w-full rounded-[16px] bg-[#EBE2E2]" />
                  <div className="h-4 bg-[#EBE2E2] rounded-full w-3/4" />
                  <div className="h-3 bg-[#F7F5F5] rounded-full w-1/2" />
                  <div className="h-9 bg-[#EBE2E2] rounded-full w-full" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {featuredPopularJobs.map((item: AssignedFeaturedJob) => (
                <JobCard
                  key={`popular-${item.job.id}-${item.imageId}`}
                  job={item.job}
                  onOpen={onSelectJob}
                  onApplyClick={onSelectJob}
                  compact
                  showImage
                  featuredImageUrl={item.imageUrl}
                  featuredImageAlt={item.imageAlt}
                />
              ))}
            </div>
          )}
        </section>

        {/* Popular Categories shortcut strip */}
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#242124]">
              Popular Job Categories
            </h2>
            <button
              type="button"
              onClick={() => onBrowseJobs({ tab: 'jobs' })}
              className="text-sm font-semibold text-[#A94F68] hover:text-[#8D3E54] whitespace-nowrap cursor-pointer"
            >
              Show All &gt;
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {POPULAR_CATEGORIES.map(({ name, icon: Icon, tint }) => (
              <button
                key={name}
                type="button"
                onClick={() => onBrowseJobs({ category: name, tab: 'jobs' })}
                className={`${tint} rounded-[22px] p-4 text-left flex flex-col justify-between gap-4 hover:shadow-md transition-all cursor-pointer`}
              >
                <div className="w-10 h-10 rounded-2xl bg-white text-[#A94F68] flex items-center justify-center shadow-sm">
                  <Icon className="w-5 h-5" />
                </div>
                <p className="font-display text-sm font-semibold text-[#242124] leading-snug">{name}</p>
              </button>
            ))}
          </div>
        </section>

        {/* LATEST INTERNATIONAL JOBS (text-only cards) */}
        <HomeJobSection
          id="latest-international-jobs"
          title="Latest International Jobs"
          subtitle="Recently published international vacancies in countries recruiting foreign workers."
          jobs={sections.latestInternational}
          loading={jobsLoading}
          onSeeAll={() => onBrowseJobs({ tab: 'jobs' })}
          onSelectJob={onSelectJob}
        />

        {/* VISA SPONSORSHIP JOBS */}
        <HomeJobSection
          id="visa-sponsorship-jobs"
          title="Visa Sponsorship Jobs"
          subtitle="Opportunities stating employer visa sponsorship or relocation support."
          jobs={sections.visaSponsorship}
          loading={jobsLoading}
          seeAllLabel="View All Visa Jobs >"
          onSeeAll={() => onBrowseJobs({ tab: 'visa', visaOnly: true })}
          onSelectJob={onSelectJob}
          accentTint="bg-[#E9EED8]/50 border border-[#D8E2BF] rounded-[28px] p-5 sm:p-6"
        />

        {/* HEALTHCARE JOBS */}
        <HomeJobSection
          title="Healthcare Jobs"
          subtitle="Registered nurses, nursing assistants, caregivers, doctors, and medical laboratory roles."
          jobs={sections.healthcare}
          loading={jobsLoading}
          onSeeAll={() => onBrowseJobs({ category: 'Nursing and Caregiving', tab: 'jobs' })}
          onSelectJob={onSelectJob}
        />

        {/* CASUAL JOBS */}
        <HomeJobSection
          title="Casual Jobs"
          subtitle="Cleaners, housekeepers, general workers, farm workers, kitchen assistants, and hospitality staff."
          jobs={sections.casual}
          loading={jobsLoading}
          onSeeAll={() => onBrowseJobs({ category: 'Cleaning and General Labour', tab: 'jobs' })}
          onSelectJob={onSelectJob}
        />

        {/* DRIVING JOBS */}
        <HomeJobSection
          title="Driving Jobs"
          subtitle="Truck drivers, HGV drivers, delivery drivers, bus drivers, taxi drivers, and forklift operators."
          jobs={sections.drivingLogistics}
          loading={jobsLoading}
          onSeeAll={() => onBrowseJobs({ category: 'Driving', tab: 'jobs' })}
          onSelectJob={onSelectJob}
        />

        {/* WAREHOUSE JOBS */}
        <HomeJobSection
          title="Warehouse Jobs"
          subtitle="Warehouse workers, assistants, pickers, packers, factory workers, and production roles."
          jobs={sections.warehouseFactory}
          loading={jobsLoading}
          onSeeAll={() => onBrowseJobs({ category: 'Warehouse and Factory', tab: 'jobs' })}
          onSelectJob={onSelectJob}
        />

        {/* REMOTE JOBS */}
        <HomeJobSection
          title="Remote Jobs"
          subtitle="Work-from-anywhere roles open to international remote applicants."
          jobs={sections.remote}
          loading={jobsLoading}
          onSeeAll={() => onBrowseJobs({ workMode: 'remote', tab: 'jobs' })}
          onSelectJob={onSelectJob}
        />

        {/* PROFESSIONAL JOBS */}
        <HomeJobSection
          title="Professional Jobs"
          subtitle="Engineering, IT, software development, finance, education, and corporate roles."
          jobs={sections.professional}
          loading={jobsLoading}
          onSeeAll={() => onBrowseJobs({ category: 'Engineering', tab: 'jobs' })}
          onSelectJob={onSelectJob}
        />

        {/* Scholarships (Retained) */}
        <section id="scholarships" className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#242124] inline-flex items-center gap-2.5">
                <Award className="w-7 h-7 text-[#A94F68]" />
                Scholarships
              </h2>
              <p className="text-sm text-[#777078] mt-1">
                Verified official government, foundation, and international scholarship portals.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onBrowseJobs({ tab: 'scholarships' })}
              className="text-sm font-semibold text-[#A94F68] hover:text-[#8D3E54] whitespace-nowrap shrink-0 cursor-pointer"
            >
              View All Scholarships &gt;
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {allScholarships.map((sch) => (
              <article
                key={sch.id}
                className="bg-white rounded-[24px] border border-[#EBE2E2] p-5 flex flex-col justify-between gap-4 hover:shadow-md transition-all"
              >
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold text-[#A94F68]">
                    {sch.sourceName} · {sch.country}
                  </p>
                  <h3 className="font-display text-base font-bold text-[#242124] leading-snug">{sch.title}</h3>
                  <p className="text-xs font-medium text-[#554F56]">{sch.provider}</p>
                  <p className="text-xs text-[#777078] line-clamp-2">{sch.coverage}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectScholarship ? onSelectScholarship(sch) : onBrowseJobs({ tab: 'scholarships' })}
                  className="h-9 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  APPLY NOW
                </button>
              </article>
            ))}
          </div>
        </section>

        {/* Top Hiring Destinations */}
        <section className="space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#242124]">
            Top Hiring Destinations
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {DESTINATION_INFO.map((dest) => (
              <button
                key={dest.name}
                type="button"
                onClick={() => onBrowseJobs({ country: dest.name, tab: 'jobs' })}
                className="bg-white rounded-[22px] border border-[#EBE2E2] p-5 flex items-center justify-between gap-3 hover:border-[#D9BFC2] hover:shadow-sm transition-all text-left cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="text-3xl leading-none shrink-0" aria-hidden="true">
                    {dest.flag}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-semibold text-[#242124] truncate">{dest.name}</h3>
                    <p className="text-xs text-[#777078] truncate">{dest.note}</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#A94F68] shrink-0" />
              </button>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section id="about" className="space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#242124]">How It Works</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-2.5">
                <span className="font-display text-sm font-bold text-[#A94F68] tabular-nums">{item.step}.</span>
                <h3 className="font-display text-base font-semibold text-[#242124]">{item.title}</h3>
                <p className="text-sm text-[#777078] leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Visa & Travel Assistance + Why Choose */}
        <section className="grid md:grid-cols-2 gap-5">
          <div className="bg-[#ECE3DF] rounded-[28px] p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
            <div className="flex-1 space-y-4">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#242124] leading-snug">
                Your International Career Journey Starts Here.
              </h2>
              <p className="text-sm text-[#554F56] leading-relaxed">
                Structured visa, work permit, document, interview, and pre-departure guidance alongside authorized professionals.
              </p>
              <button
                type="button"
                onClick={onOpenVisa}
                className="inline-flex items-center gap-2 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-sm px-6 py-3 transition-colors whitespace-nowrap cursor-pointer"
              >
                Visa &amp; Travel Guide
              </button>
            </div>
            <SafeImage
              imageKey="visa"
              src={APP_IMAGES.visa}
              alt="Passport holder and organized travel documents"
              className="w-full sm:w-44 h-36 rounded-2xl shrink-0"
            />
          </div>

          <div className="bg-[#E9EED8] rounded-[28px] p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#242124]">
                Why Choose Terralink Careers
              </h2>
              <p className="text-sm text-[#4A4E44] leading-relaxed">
                Instant mobile-first job browsing, transparent sponsorship status, direct application tracking, and honest immigration disclosures.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-[#3C4234]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#A94F68]" />
                Protected CV handling
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Globe2 className="w-4 h-4 text-[#A94F68]" />
                Live FX conversion
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-[#A94F68]" />
                Clear fee disclosure
              </span>
            </div>
          </div>
        </section>

        {/* Hiring Team Callout */}
        <section className="bg-white rounded-[28px] border border-[#EBE2E2] p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-semibold text-[#A94F68] inline-flex items-center gap-1.5">
              <Building2 className="w-4 h-4" />
              Hiring Team
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#242124]">
              Looking for Qualified Talent?
            </h2>
            <p className="text-sm text-[#777078]">
              Connect with skilled professionals from Africa and beyond. Reach our recruitment desk directly.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`tel:${CONTACT_CONFIG.phoneHref}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#F7F5F5] hover:bg-[#EBE2E2] text-[#242124] font-semibold text-sm px-5 py-3 transition-colors whitespace-nowrap"
            >
              <Phone className="w-4 h-4 text-[#A94F68]" />
              Call Now
            </a>
            <a
              href={`https://wa.me/${CONTACT_CONFIG.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#242124] hover:bg-[#3A353A] text-white font-semibold text-sm px-5 py-3 transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp Us
            </a>
            <button
              type="button"
              onClick={() => onOpenEmployerAuth('register')}
              className="inline-flex items-center gap-2 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-sm px-6 py-3 transition-colors whitespace-nowrap cursor-pointer"
            >
              Create Employer Account
            </button>
            <button
              type="button"
              onClick={onContactHiring}
              className="inline-flex items-center gap-2 rounded-full border border-[#D9BFC2] hover:border-[#A94F68] text-[#A94F68] font-semibold text-sm px-5 py-3 transition-colors whitespace-nowrap cursor-pointer"
            >
              Quick Enquiry
            </button>
          </div>
        </section>

        {/* Contact & Support */}
        <section id="contact" className="bg-[#EBE2E2] rounded-[28px] p-6 sm:p-10 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#242124]">Contact and Support</h2>
            <p className="text-sm text-[#5E575D]">
              Speak directly with the Terralink Careers recruitment desk.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <a
              href={`tel:${CONTACT_CONFIG.phoneHref}`}
              className="bg-white rounded-[22px] p-5 flex items-center gap-3.5 hover:shadow-sm transition-all"
            >
              <div className="w-10 h-10 rounded-2xl bg-[#F1DCE8] text-[#A94F68] flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-[#777078]">Call Now</p>
                <p className="font-display text-sm font-semibold text-[#242124] tabular-nums truncate">
                  {CONTACT_CONFIG.phoneDisplay}
                </p>
              </div>
            </a>
            <a
              href={`https://wa.me/${CONTACT_CONFIG.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white rounded-[22px] p-5 flex items-center gap-3.5 hover:shadow-sm transition-all"
            >
              <div className="w-10 h-10 rounded-2xl bg-[#E9EED8] text-[#2F5B35] flex items-center justify-center shrink-0">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-[#777078]">WhatsApp</p>
                <p className="font-display text-sm font-semibold text-[#242124] truncate">Chat with us</p>
              </div>
            </a>
            <a
              href={`mailto:${CONTACT_CONFIG.email}`}
              className="bg-white rounded-[22px] p-5 flex items-center gap-3.5 hover:shadow-sm transition-all"
            >
              <div className="w-10 h-10 rounded-2xl bg-[#DDE0F2] text-[#3E456B] flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-[#777078]">Email</p>
                <p className="font-display text-sm font-semibold text-[#242124] truncate">{CONTACT_CONFIG.email}</p>
              </div>
            </a>
            <a
              href={CONTACT_CONFIG.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white rounded-[22px] p-5 flex items-center gap-3.5 hover:shadow-sm transition-all"
            >
              <div className="w-10 h-10 rounded-2xl bg-[#ECE3DF] text-[#A94F68] flex items-center justify-center shrink-0">
                <ArrowRight className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-[#777078]">Telegram</p>
                <p className="font-display text-sm font-semibold text-[#242124] truncate">
                  @{CONTACT_CONFIG.telegramHandle}
                </p>
              </div>
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#EBE2E2] bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-[#777078]">
          <p className="font-display font-semibold text-[#242124]">Terralink Careers</p>
          <p className="text-center">
            Registration fees never guarantee employment or visa approval.
            <span aria-hidden="true"> · </span>
            {CONTACT_CONFIG.email}
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onBrowseJobs({ tab: 'jobs' })}
              className="hover:text-[#A94F68] cursor-pointer whitespace-nowrap"
            >
              Find Jobs
            </button>
            <button
              type="button"
              onClick={() => onBrowseJobs({ tab: 'scholarships' })}
              className="hover:text-[#A94F68] cursor-pointer whitespace-nowrap"
            >
              Scholarships
            </button>
            <button
              type="button"
              onClick={() => onStartJobSeeker('login')}
              className="hover:text-[#A94F68] cursor-pointer whitespace-nowrap"
            >
              Login
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

function HomeJobSection({
  id,
  title,
  subtitle,
  jobs,
  loading,
  onSeeAll,
  seeAllLabel = 'Show All >',
  onSelectJob,
  accentTint = '',
}: {
  id?: string;
  title: string;
  subtitle: string;
  jobs: JobRecord[];
  loading?: boolean;
  onSeeAll: () => void;
  seeAllLabel?: string;
  onSelectJob: (job: JobRecord) => void;
  accentTint?: string;
}) {
  if (!loading && jobs.length === 0) return null;

  return (
    <section id={id} className={`space-y-5 ${accentTint}`}>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#242124]">{title}</h2>
          <p className="text-sm text-[#777078] mt-1">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onSeeAll}
          className="text-sm font-semibold text-[#A94F68] hover:text-[#8D3E54] whitespace-nowrap shrink-0 cursor-pointer"
        >
          {seeAllLabel}
        </button>
      </div>

      {loading && jobs.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-[22px] p-4 space-y-3 animate-pulse border border-[#EBE2E2]">
              <div className="h-3 bg-[#F7F5F5] rounded-full w-1/3" />
              <div className="h-4 bg-[#EBE2E2] rounded-full w-4/5" />
              <div className="h-3 bg-[#F7F5F5] rounded-full w-2/3" />
              <div className="h-3 bg-[#F7F5F5] rounded-full w-1/2" />
              <div className="h-9 bg-[#EBE2E2] rounded-full w-full" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {jobs.slice(0, 4).map((job) => (
            <JobCard
              key={`${id || title}-${job.id}`}
              job={job}
              onOpen={onSelectJob}
              onApplyClick={onSelectJob}
              compact
            />
          ))}
        </div>
      )}
    </section>
  );
}
