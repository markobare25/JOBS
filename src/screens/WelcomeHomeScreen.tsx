import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  Globe2,
  GraduationCap,
  Loader2,
  Search,
  Share2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  APP_CONSTANTS,
  DESTINATION_INFO,
  OFFICIAL_SCHOLARSHIP_PORTALS,
  POPULAR_CATEGORIES_HOME,
} from '../data/constants';
import { assignUniqueFeaturedImages } from '../data/jobFormatting';
import { shareApp } from '../lib/externalActions';
import { ContactBrandCard } from '../components/ContactBrandCard';
import { SectionHeader } from '../components/Common';
import { JobCard } from '../components/JobCard';
import type {
  AccountSectionIndex,
  AppTab,
  JobDatabaseSections,
  JobRecord,
  ScholarshipRecord,
  SeedDatasetStats,
} from '../types/models';

export function WelcomeHomeScreen({
  isLoadingJobs,
  stats,
  homeSections,
  savedIds,
  appliedIds,
  onNavigateTab,
  onOpenJobsPreset,
  onOpenJobDetail,
  onToggleSaveJob,
  onOpenScholarship,
  onOpenHiringEnquiry,
  onNotice,
}: {
  isLoadingJobs: boolean;
  stats: SeedDatasetStats;
  homeSections: JobDatabaseSections;
  savedIds: Set<string>;
  appliedIds: Set<string>;
  onNavigateTab: (tab: AppTab, accountSection?: AccountSectionIndex) => void;
  onOpenJobsPreset: (opts: {
    query?: string;
    country?: string;
    category?: string;
    visaFilter?: 'all' | 'any_sponsored';
    internshipsOnly?: boolean;
  }) => void;
  onOpenJobDetail: (job: JobRecord) => void;
  onToggleSaveJob: (job: JobRecord) => void;
  onOpenScholarship: (scholarship: ScholarshipRecord) => void;
  onOpenHiringEnquiry: () => void;
  onNotice: (msg: string) => void;
}) {
  const [searchText, setSearchText] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [visaImgFailed, setVisaImgFailed] = useState(false);

  const featuredJobs = useMemo(
    () => assignUniqueFeaturedImages(homeSections.popular),
    [homeSections.popular]
  );

  const statItems = [
    { value: stats.totalJobs, label: 'Open Vacancies', bg: 'bg-[#F1DCE8]', text: 'text-[#A94F68]' },
    { value: stats.totalCountries, label: 'Countries', bg: 'bg-[#DDE0F2]', text: 'text-[#3E456B]' },
    { value: stats.totalCompanies, label: 'Employers', bg: 'bg-[#ECE3DF]', text: 'text-[#242124]' },
    { value: stats.totalVisaSponsored, label: 'Visa Sponsored', bg: 'bg-[#E9EED8]', text: 'text-[#354624]' },
    { value: stats.totalCasualJobs, label: 'Entry & Trades', bg: 'bg-[#EBE2E2]', text: 'text-[#242124]' },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onOpenJobsPreset({ query: searchText.trim() || undefined });
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Brand Header Row */}
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-[20px] font-semibold text-[#242124] leading-[26px] truncate">
            {APP_CONSTANTS.APP_NAME}
          </h1>
          <p className="text-[12px] text-[#777078] leading-[17px]">International Jobs &amp; Verified Hiring</p>
        </div>
        <button
          type="button"
          data-testid="home_share_button"
          aria-label={`Share ${APP_CONSTANTS.APP_NAME}`}
          onClick={() => void shareApp(onNotice)}
          className="w-10 h-10 rounded-full bg-white border border-[#EBE2E2] flex items-center justify-center text-[#A94F68] hover:bg-[#FCF9FA] transition-colors shrink-0 cursor-pointer"
        >
          <Share2 size={18} />
        </button>
      </header>

      {/* Hero Banner Card */}
      <section className="rounded-[28px] bg-[#EBE2E2] overflow-hidden">
        <div className="relative w-full h-[196px] sm:h-[220px] bg-gradient-to-br from-[#242124] to-[#A94F68]">
          {!heroImgFailed && (
            <img
              src="/images/hero_global_careers.jpg"
              alt={`Global professionals at ${APP_CONSTANTS.APP_NAME}`}
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-[#242124]/80" />
          <div className="absolute bottom-0 left-0 right-0 p-5 space-y-1.5">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#A94F68] text-white text-[11px] font-semibold tracking-wide">
              GLOBAL RECRUITMENT
            </span>
            <h2 className="font-display text-[26px] sm:text-[30px] font-bold text-white leading-[32px] tracking-[-0.02em]">
              Your Career. Your Future.
            </h2>
          </div>
        </div>

        <div className="p-5 space-y-3">
          <p className="text-[14px] text-[#242124] leading-[20px]">
            Discover international jobs, scholarships, and verified global employers with transparent visa guidance.
          </p>

          <form onSubmit={handleSearchSubmit} className="space-y-3">
            <div className="relative">
              <Search
                size={18}
                className="text-[#A94F68] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search nurse, driver, cleaner, UK…"
                data-testid="home_search_input"
                className="w-full rounded-full bg-white border border-transparent focus:border-[#A94F68] pl-11 pr-4 py-3 text-[14px] text-[#242124] placeholder:text-[#777078] focus:outline-none focus:ring-2 focus:ring-[#A94F68]/15"
              />
            </div>

            <button
              type="submit"
              data-testid="home_search_button"
              className="w-full min-h-[50px] rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-bold text-[14px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Explore International Jobs</span>
              <ArrowRight size={18} />
            </button>
          </form>

          {/* Dual CTA Cards */}
          <div className="grid grid-cols-2 gap-2.5 pt-0.5">
            <button
              type="button"
              data-testid="cta_job_seeker"
              onClick={() => onNavigateTab('account', 2)}
              className="rounded-[20px] bg-white border border-[#D9BFC2] p-3.5 text-left hover:bg-[#FCF9FA] transition-colors flex flex-col gap-1 min-h-[84px] cursor-pointer"
            >
              <Briefcase size={20} className="text-[#A94F68]" />
              <span className="text-[13px] font-bold text-[#242124]">Job Seeker</span>
              <span className="text-[12px] text-[#777078]">Browse &amp; apply</span>
            </button>

            <button
              type="button"
              data-testid="cta_continue_as_hirer"
              onClick={() => onNavigateTab('account', 4)}
              className="rounded-[20px] bg-[#242124] p-3.5 text-left hover:bg-[#353035] transition-colors flex flex-col gap-1 min-h-[84px] cursor-pointer"
            >
              <Building2 size={20} className="text-[#F1DCE8]" />
              <span className="text-[13px] font-bold text-white">Continue as a Hirer</span>
              <span className="text-[12px] text-white/75">Post vacancies</span>
            </button>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section>
        {isLoadingJobs ? (
          <div className="flex items-center justify-center gap-2.5 py-4 text-[14px] text-[#777078]">
            <Loader2 size={18} className="animate-spin text-[#A94F68]" />
            <span>Loading verified vacancies…</span>
          </div>
        ) : (
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {statItems.map((item) => (
              <div
                key={item.label}
                className={`${item.bg} rounded-[20px] px-4 py-3 min-w-[126px] shrink-0`}
              >
                <div className={`font-display text-[20px] font-bold tabular-nums leading-[26px] ${item.text}`}>
                  {item.value}
                </div>
                <div className="text-[12px] text-[#242124] whitespace-nowrap">{item.label}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Popular Job Opportunities */}
      {featuredJobs.length > 0 && (
        <section className="space-y-3">
          <SectionHeader
            title="Popular Job Opportunities"
            subtitle="Hand-picked high-demand roles across top hiring corridors"
            actionLabel="View all"
            onAction={() => onOpenJobsPreset({})}
          />
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
            {featuredJobs.map((featured) => (
              <JobCard
                key={featured.job.id}
                job={featured.job}
                isSaved={savedIds.has(featured.job.id)}
                isApplied={appliedIds.has(featured.job.id)}
                onToggleSave={() => onToggleSaveJob(featured.job)}
                onClick={() => onOpenJobDetail(featured.job)}
                featuredImageUrl={featured.imageUrl}
                featuredImageAlt={featured.imageAlt}
                className="w-[280px] sm:w-[292px] shrink-0"
              />
            ))}
          </div>
        </section>
      )}

      {/* Popular Categories */}
      <section className="space-y-3">
        <SectionHeader
          title="Popular Categories"
          subtitle="Jump directly into the sectors hiring internationally"
          actionLabel="All jobs"
          onAction={() => onOpenJobsPreset({})}
        />
        <div className="flex flex-wrap gap-2">
          {POPULAR_CATEGORIES_HOME.map((cat, idx) => {
            const palette = [
              'bg-[#F1DCE8]',
              'bg-[#DDE0F2]',
              'bg-[#ECE3DF]',
              'bg-[#E9EED8]',
            ][idx % 4];
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onOpenJobsPreset({ category: cat })}
                className={`${palette} text-[#242124] rounded-[18px] px-4 py-3 text-[12px] font-semibold hover:brightness-95 transition-all min-h-[44px] cursor-pointer`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Visa Sponsorship Strip */}
      {homeSections.visaSponsorship.length > 0 && (
        <section className="space-y-3">
          <SectionHeader
            title="Visa Sponsorship Roles"
            subtitle="Roles noting confirmed or eligibility-based sponsorship"
            actionLabel="Filter"
            onAction={() => onOpenJobsPreset({ visaFilter: 'any_sponsored' })}
          />
          <div className="space-y-3">
            {homeSections.visaSponsorship.slice(0, 3).map((job) => (
              <JobCard
                key={`visa_${job.id}`}
                job={job}
                isSaved={savedIds.has(job.id)}
                isApplied={appliedIds.has(job.id)}
                onToggleSave={() => onToggleSaveJob(job)}
                onClick={() => onOpenJobDetail(job)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Healthcare & Nursing Strip */}
      {homeSections.healthcare.length > 0 && (
        <section className="space-y-3">
          <SectionHeader
            title="Healthcare & Nursing"
            subtitle="Nurses, caregivers, and clinical support roles abroad"
            actionLabel="See all"
            onAction={() => onOpenJobsPreset({ category: 'Nursing and Caregiving' })}
          />
          <div className="space-y-3">
            {homeSections.healthcare.slice(0, 2).map((job) => (
              <JobCard
                key={`hc_${job.id}`}
                job={job}
                isSaved={savedIds.has(job.id)}
                isApplied={appliedIds.has(job.id)}
                onToggleSave={() => onToggleSaveJob(job)}
                onClick={() => onOpenJobDetail(job)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Scholarships Preview */}
      <section className="rounded-[24px] bg-[#DDE0F2] p-5 space-y-3">
        <div className="flex items-center gap-2">
          <GraduationCap size={20} className="text-[#3E456B]" />
          <h2 className="font-display text-[17px] font-semibold text-[#242124]">
            Official Global Scholarships
          </h2>
        </div>
        <p className="text-[13px] text-[#3E456B] leading-[19px]">
          Explore {OFFICIAL_SCHOLARSHIP_PORTALS.length} verified government and foundation funding portals including
          Chevening, Commonwealth, DAAD, Fulbright &amp; Erasmus Mundus.
        </p>
        <div className="space-y-2">
          {OFFICIAL_SCHOLARSHIP_PORTALS.slice(0, 2).map((portal) => (
            <button
              key={portal.id}
              type="button"
              onClick={() => onOpenScholarship(portal)}
              className="w-full rounded-[16px] bg-white p-3.5 text-left flex items-center justify-between gap-3 hover:bg-[#FCF9FA] transition-colors cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-[13px] font-bold text-[#242124] truncate">{portal.title}</div>
                <div className="text-[12px] text-[#777078] truncate">
                  {portal.country} · {portal.fundingType}
                </div>
              </div>
              <ArrowRight size={17} className="text-[#A94F68] shrink-0" />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab('scholarships')}
          className="text-[13px] font-bold text-[#242124] hover:text-[#A94F68] py-1 transition-colors cursor-pointer"
        >
          Browse all scholarships
        </button>
      </section>

      {/* Top Hiring Destinations */}
      <section className="space-y-3">
        <SectionHeader
          title="Top Hiring Destinations"
          subtitle="Tap a country to browse open vacancies"
        />
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
          {DESTINATION_INFO.map((dest) => (
            <button
              key={dest.name}
              type="button"
              onClick={() => onOpenJobsPreset({ country: dest.name })}
              className="w-[174px] shrink-0 rounded-[20px] bg-white border border-[#EBE2E2] p-3.5 text-left hover:border-[#D9BFC2] transition-colors space-y-1 cursor-pointer"
            >
              <div className="text-[26px] leading-none mb-1">{dest.flag}</div>
              <div className="text-[13px] font-bold text-[#242124] truncate">{dest.name}</div>
              <div className="text-[12px] text-[#777078] line-clamp-2 leading-[17px]">{dest.note}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Visa Guide Teaser */}
      <button
        type="button"
        onClick={() => onNavigateTab('visa')}
        className="w-full text-left rounded-[24px] bg-white border border-[#EBE2E2] overflow-hidden hover:border-[#D9BFC2] transition-colors cursor-pointer block"
      >
        <div className="w-full h-[152px] bg-gradient-to-br from-[#F1DCE8] to-[#DDE0F2] overflow-hidden">
          {!visaImgFailed && (
            <img
              src="/images/visa_journey.jpg"
              alt="Passport and international travel documents"
              referrerPolicy="no-referrer"
              onError={() => setVisaImgFailed(true)}
              className="w-full h-full object-cover"
            />
          )}
        </div>
        <div className="p-4 space-y-2">
          <div className="flex items-center gap-1.5">
            <Globe2 size={18} className="text-[#A94F68]" />
            <h2 className="font-display text-[15px] font-semibold text-[#242124]">
              Work Visas &amp; Relocation Guide
            </h2>
          </div>
          <p className="text-[13px] text-[#777078] leading-[19px]">
            Country-specific pathways, required documents checklist, and official government links for 8 major destinations.
          </p>
          <span className="inline-flex items-center gap-1 text-[13px] font-bold text-[#A94F68]">
            Open visa guide
            <ArrowRight size={15} />
          </span>
        </div>
      </button>

      {/* How It Works */}
      <section className="rounded-[24px] bg-[#FCF9FA] border border-[#EBE2E2] p-5 space-y-3">
        <h2 className="font-display text-[17px] font-semibold text-[#242124]">How It Works</h2>
        <div className="space-y-2.5">
          {[
            ['01', 'Explore verified international jobs & filter by destination or sponsorship.'],
            ['02', 'Sign in with Google to save opportunities, set job alerts, and complete your profile.'],
            ['03', 'Apply directly to vacancies and track submission statuses in your account.'],
            ['04', 'Review official embassy links and prepare your documents with our visa guide.'],
          ].map(([step, desc]) => (
            <div key={step} className="flex items-start gap-2.5">
              <span className="inline-flex items-center justify-center rounded-[10px] bg-[#F1DCE8] text-[#A94F68] text-[12px] font-bold px-2 py-1 tabular-nums shrink-0">
                {step}
              </span>
              <p className="text-[13px] text-[#242124] leading-[19px]">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Hiring Team Callout */}
      <section className="rounded-[24px] bg-[#242124] p-5 space-y-3 text-white">
        <div className="flex items-center gap-2">
          <BadgeCheck size={20} className="text-[#F1DCE8]" />
          <h2 className="font-display text-[17px] font-semibold text-white">Hiring Global Talent?</h2>
        </div>
        <p className="text-[13px] text-white/85 leading-[19px]">
          Register your organization on {APP_CONSTANTS.APP_NAME} or send our recruitment desk a hiring enquiry.
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onNavigateTab('account', 4)}
            className="min-h-[46px] rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white text-[13px] font-bold px-3 transition-colors cursor-pointer"
          >
            Employer Portal
          </button>
          <button
            type="button"
            onClick={onOpenHiringEnquiry}
            className="min-h-[46px] rounded-full border border-white/50 text-white hover:bg-white/10 text-[13px] font-bold px-3 transition-colors cursor-pointer"
          >
            Send Enquiry
          </button>
        </div>
      </section>

      {/* Contact & Share Card */}
      <ContactBrandCard onNotice={onNotice} />
    </div>
  );
}
