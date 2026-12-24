import {
  ArrowRight,
  Briefcase,
  Building2,
  Compass,
  Globe2,
  HeartPulse,
  Laptop,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
  UserRound,
  UtensilsCrossed,
  Wrench,
} from 'lucide-react';
import {
  APP_IMAGES,
  CONTACT_CONFIG,
  DESTINATION_INFO,
  DiscoveryTab,
  JobRecord,
  PlatformSettings,
  SITE_STATS,
  TINT_BG,
} from '../types';
import { SafeImage } from './ImageCard';

interface WelcomeViewProps {
  settings: PlatformSettings;
  sampleJobs: JobRecord[];
  onStartJobSeeker: (mode?: 'login' | 'register') => void;
  onOpenEmployerAuth: (mode?: 'login' | 'register') => void;
  onContactHiring: () => void;
  onBrowseJobs: (category?: string, country?: string, tab?: DiscoveryTab) => void;
  onOpenVisa: () => void;
  onSelectJob: (job: JobRecord) => void;
}

const POPULAR_CATEGORIES = [
  { name: 'Healthcare and Nursing', icon: HeartPulse, tint: 'bg-[#F1DCE8]' },
  { name: 'Hospitality and Hotels', icon: UtensilsCrossed, tint: 'bg-[#ECE3DF]' },
  { name: 'Driving and Logistics', icon: Truck, tint: 'bg-[#DDE0F2]' },
  { name: 'IT and Technology', icon: Laptop, tint: 'bg-[#E9EED8]' },
  { name: 'Construction', icon: Wrench, tint: 'bg-[#F1DCE8]' },
  { name: 'Caregiving', icon: ShieldCheck, tint: 'bg-[#DDE0F2]' },
];

const HOW_IT_WORKS = [
  { step: '01', title: 'Create Account', text: 'Register with your country code and email.' },
  { step: '02', title: 'Complete Profile', text: 'Add skills, qualifications, and upload your CV.' },
  { step: '03', title: 'Activate Access', text: 'Pay the one-time USD 10 local-currency fee where applicable.' },
  { step: '04', title: 'Apply & Connect', text: 'Submit applications and prepare for employer interviews.' },
];

export function WelcomeView({
  settings,
  sampleJobs,
  onStartJobSeeker,
  onOpenEmployerAuth,
  onContactHiring,
  onBrowseJobs,
  onOpenVisa,
  onSelectJob,
}: WelcomeViewProps) {
  const featured = sampleJobs.slice(0, 4);

  return (
    <div id="home" className="min-h-screen bg-[#F7F5F5]">
      {/* Clean 3-zone header: Brand | Nav links | Login CTA */}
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
              onClick={() => onBrowseJobs(undefined, undefined, 'jobs')}
              className="hover:text-[#A94F68] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Jobs
            </button>
            <button
              type="button"
              onClick={() => onBrowseJobs(undefined, undefined, 'courses')}
              className="hover:text-[#A94F68] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Courses
            </button>
            <button
              type="button"
              onClick={() => onBrowseJobs(undefined, undefined, 'scholarships')}
              className="hover:text-[#A94F68] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Scholarships
            </button>
            <button
              type="button"
              onClick={() => onBrowseJobs(undefined, undefined, 'companies')}
              className="hover:text-[#A94F68] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Companies
            </button>
            <button
              type="button"
              onClick={() => onBrowseJobs(undefined, undefined, 'internships')}
              className="hover:text-[#A94F68] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Internships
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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-12 sm:space-y-16">
        {/* Hero section inspired by screenshot's blush rounded prompt card */}
        <section className="grid lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-[#EBE2E2] rounded-[28px] p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
            <div className="space-y-3">
              <p className="text-sm font-semibold text-[#A94F68]">Terralink Careers</p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#242124] leading-[1.12] text-balance">
                {settings.heroHeading || 'Your Career. Your Future.'}
              </h1>
              <p className="text-base sm:text-lg text-[#554F56] max-w-xl leading-relaxed">
                Explore international job opportunities and connect with employers around the world.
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
                      I'm looking for a job
                    </h2>
                    <p className="text-sm text-[#777078] mt-1">
                      Create your profile and explore verified international vacancies.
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
              alt="African professionals at an international career hub"
              className="w-full h-full"
              imgClassName="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-6 text-white">
              <p className="font-display text-lg font-semibold">Global Opportunities</p>
              <p className="text-sm text-white/90 mt-0.5">
                Connecting talent from 13 African countries to international employers.
              </p>
            </div>
          </div>
        </section>

        {/* Three Statistic Cards immediately below hero (configurable target figures) */}
        <section className="space-y-2.5">
          <div className="grid grid-cols-3 gap-3 sm:gap-5">
            {SITE_STATS.map((stat) => (
              <div
                key={stat.label}
                className="bg-white rounded-[24px] border border-[#EBE2E2] p-5 sm:p-7 text-center shadow-sm"
              >
                <p className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold text-[#A94F68] tabular-nums leading-none">
                  {stat.value}
                </p>
                <p className="text-xs sm:text-sm font-semibold text-[#5E575D] mt-2">{stat.label}</p>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-center text-[#777078]">
            Target network figures displayed for layout reference and configurable with verified totals before launch.
          </p>
        </section>

        {/* Popular Job Categories */}
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#242124]">
              Popular Job Categories
            </h2>
            <button
              type="button"
              onClick={() => onBrowseJobs()}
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
                onClick={() => onBrowseJobs(name)}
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

        {/* Featured International Jobs */}
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#242124]">
                Featured International Jobs
              </h2>
              <p className="text-sm text-[#777078] mt-1">
                Sample demonstration roles clearly labelled until replaced by verified employer vacancies.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onBrowseJobs()}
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
                      {job.isSample ? 'Sample Data' : 'Verified'}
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
                onClick={() => onBrowseJobs(undefined, dest.name)}
                className="bg-white rounded-[22px] border border-[#EBE2E2] p-5 flex items-center justify-between gap-3 hover:border-[#D9BFC2] hover:shadow-sm transition-all text-left cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="text-3xl leading-none shrink-0" aria-hidden="true">{dest.flag}</span>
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
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#242124]">
            How It Works
          </h2>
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

        {/* Visa & Travel Assistance + Why Choose Terralink Careers */}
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
                Simple mobile-first onboarding, live local currency conversion, direct recruitment notifications, and honest immigration disclosures.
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

        {/* Simple Hiring Team Callout (no employer portal) */}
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
            <button type="button" onClick={() => onBrowseJobs()} className="hover:text-[#A94F68] cursor-pointer whitespace-nowrap">
              Find Jobs
            </button>
            <button type="button" onClick={() => onStartJobSeeker('login')} className="hover:text-[#A94F68] cursor-pointer whitespace-nowrap">
              Login
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
