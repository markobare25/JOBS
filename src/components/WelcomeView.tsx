import { ArrowRight, Briefcase, Compass, Globe2, ShieldCheck, UserRound } from 'lucide-react';
import { APP_IMAGES, JobRecord, PlatformSettings, TINT_BG } from '../types';
import { SafeImage } from './ImageCard';

interface WelcomeViewProps {
  settings: PlatformSettings;
  sampleJobs: JobRecord[];
  onSelectRole: (role: 'job_seeker' | 'employer', mode?: 'login' | 'register') => void;
  onBrowseJobs: () => void;
  onOpenVisa: () => void;
  onSelectJob: (job: JobRecord) => void;
}

export function WelcomeView({
  settings,
  sampleJobs,
  onSelectRole,
  onBrowseJobs,
  onOpenVisa,
  onSelectJob,
}: WelcomeViewProps) {
  const featured = sampleJobs.slice(0, 4);

  return (
    <div className="min-h-screen bg-[#F7F5F5]">
      {/* Clean 3-zone top navigation bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EBE2E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="font-display text-lg font-bold tracking-tight text-[#242124] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Terralink Careers
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#777078]">
            <button
              type="button"
              onClick={onBrowseJobs}
              className="hover:text-[#A94F68] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Jobs
            </button>
            <button
              type="button"
              onClick={onOpenVisa}
              className="hover:text-[#A94F68] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Visa Guide
            </button>
            <button
              type="button"
              onClick={() => onSelectRole('employer', 'register')}
              className="hover:text-[#A94F68] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              For Employers
            </button>
            <button
              type="button"
              onClick={() => onSelectRole('job_seeker', 'login')}
              className="hover:text-[#A94F68] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          </nav>

          <button
            type="button"
            onClick={() => onSelectRole('job_seeker', 'register')}
            className="rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-xs sm:text-sm px-5 py-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Get Started
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-10 sm:space-y-14">
        {/* Hero Card matching screenshot's soft blush rounded prompt + split photography */}
        <section className="grid lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-[#EBE2E2] rounded-[28px] p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <p className="text-sm font-semibold text-[#A94F68]">Terralink Careers</p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#242124] leading-[1.12] text-balance">
                {settings.heroHeading}
              </h1>
              <p className="text-base sm:text-lg text-[#554F56] max-w-xl leading-relaxed">
                {settings.heroSubheading}
              </p>
            </div>

            {/* Two large clickable user-type selection cards */}
            <div className="grid sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => onSelectRole('job_seeker', 'register')}
                className="group text-left bg-white rounded-[24px] p-5 sm:p-6 shadow-sm hover:shadow-md transition-all border border-white hover:border-[#D9BFC2] flex flex-col justify-between gap-5 cursor-pointer"
              >
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#F1DCE8] text-[#A94F68] flex items-center justify-center">
                    <UserRound className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#242124]">
                      I'm looking for a job
                    </h2>
                    <p className="text-sm text-[#777078] mt-1 leading-relaxed">
                      Discover opportunities and apply for international jobs.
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
                onClick={() => onSelectRole('employer', 'register')}
                className="group text-left bg-white rounded-[24px] p-5 sm:p-6 shadow-sm hover:shadow-md transition-all border border-white hover:border-[#D9BFC2] flex flex-col justify-between gap-5 cursor-pointer"
              >
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#DDE0F2] text-[#3E456B] flex items-center justify-center">
                    <Briefcase className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#242124]">
                      I'm hiring
                    </h2>
                    <p className="text-sm text-[#777078] mt-1 leading-relaxed">
                      Find qualified candidates and publish job opportunities.
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center justify-between gap-2 w-full rounded-full bg-[#242124] group-hover:bg-[#3A353A] text-white font-semibold text-sm px-5 py-3 transition-colors whitespace-nowrap">
                  <span>Continue as Hiring Team</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-[28px] overflow-hidden bg-[#ECE3DF] relative min-h-[260px] lg:min-h-full">
            <SafeImage
              imageKey="hero"
              src={APP_IMAGES.hero}
              alt="African professionals arriving at an international career hub"
              className="w-full h-full"
              imgClassName="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-6 text-white">
              <p className="font-display text-lg font-semibold">13 African Candidate Markets</p>
              <p className="text-sm text-white/90 mt-0.5">
                Connecting talent to UK, Canada, Germany, Netherlands, Ireland, Australia and more.
              </p>
            </div>
          </div>
        </section>

        {/* Featured sample roles in screenshot's signature pastel product-card grid */}
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#242124]">
                Popular Opportunities
              </h2>
              <p className="text-sm text-[#777078] mt-1">
                Browse sample international roles before signing up. Sample listings are clearly labelled.
              </p>
            </div>
            <button
              type="button"
              onClick={onBrowseJobs}
              className="text-sm font-semibold text-[#A94F68] hover:text-[#8D3E54] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Show All &gt;
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featured.map((job) => {
              const tintClass = TINT_BG[job.tintKey || 'lavender'];
              return (
                <button
                  key={job.id}
                  type="button"
                  onClick={() => onSelectJob(job)}
                  className={`${tintClass} rounded-[24px] p-4 text-left flex flex-col justify-between gap-4 hover:shadow-md transition-all cursor-pointer group`}
                >
                  <div className="aspect-[4/3] w-full rounded-[18px] overflow-hidden bg-white/70">
                    <SafeImage
                      imageKey={job.imageKey}
                      alt={job.title}
                      className="w-full h-full"
                      imgClassName="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#777078]">
                      {job.destinationCountry}
                      <span aria-hidden="true"> · </span>
                      {job.isSample ? 'Sample Listing' : job.verifiedEmployer ? 'Verified' : 'Approved'}
                    </p>
                    <h3 className="font-display text-base font-semibold text-[#242124] leading-snug line-clamp-2">
                      {job.title}
                    </h3>
                    <div className="pt-2 flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#242124] tabular-nums truncate">
                        {job.salaryLabel}
                      </span>
                      <span className="w-9 h-9 rounded-full bg-white text-[#A94F68] flex items-center justify-center shadow-sm shrink-0 group-hover:bg-[#A94F68] group-hover:text-white transition-colors">
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Visa & Recruitment Guidance banner styled like screenshot's "Exciting Deals" wide cards */}
        <section className="grid md:grid-cols-2 gap-5">
          <div className="bg-[#ECE3DF] rounded-[28px] p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
            <div className="flex-1 space-y-4">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#242124] leading-snug">
                International Recruitment &amp; Visa Assistance
              </h2>
              <p className="text-sm text-[#554F56] leading-relaxed">
                Step-by-step guidance from job discovery and interviews to work permit preparation with authorized partners.
              </p>
              <button
                type="button"
                onClick={onOpenVisa}
                className="inline-flex items-center gap-2 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-sm px-6 py-3 transition-colors whitespace-nowrap cursor-pointer"
              >
                Explore Guide
              </button>
            </div>
            <SafeImage
              imageKey="visa"
              src={APP_IMAGES.visa}
              alt="Travel and visa preparation documents"
              className="w-full sm:w-44 h-36 rounded-2xl shrink-0"
            />
          </div>

          <div className="bg-[#E9EED8] rounded-[28px] p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#242124] leading-snug">
                Transparent &amp; Fair Process
              </h2>
              <p className="text-sm text-[#4A4E44] leading-relaxed">
                Where candidate registration fees are permitted, the one-time $5 USD fee is shown in your local currency with live exchange rates. It never guarantees a job or visa.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-[#3C4234]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#A94F68]" />
                Server-verified payments
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Globe2 className="w-4 h-4 text-[#A94F68]" />
                Live FX conversion
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-[#A94F68]" />
                Authorized visa partners
              </span>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#EBE2E2] bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#777078]">
          <p className="font-display font-semibold text-[#242124]">Terralink Careers</p>
          <p className="text-center sm:text-left">
            Support: {settings.contactEmail}
            <span aria-hidden="true"> · </span>
            Employment offers &amp; visas are decided solely by employers and governments.
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onBrowseJobs}
              className="hover:text-[#A94F68] cursor-pointer whitespace-nowrap"
            >
              Browse Jobs
            </button>
            <button
              type="button"
              onClick={() => onSelectRole('job_seeker', 'login')}
              className="hover:text-[#A94F68] cursor-pointer whitespace-nowrap"
            >
              Sign In
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
