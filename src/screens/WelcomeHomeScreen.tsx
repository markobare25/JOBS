import {
  Briefcase,
  Building2,
  ChevronRight,
  Globe2,
  GraduationCap,
  Loader2,
  Search,
  User as UserIcon,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  DESTINATION_INFO,
  OFFICIAL_SCHOLARSHIP_PORTALS,
  POPULAR_CATEGORIES_HOME,
  getFirstName,
} from '../data/constants';
import { assignUniqueFeaturedImages } from '../data/jobFormatting';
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
  userName,
  userEmail,
  applicationsCount,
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
  userName?: string | null;
  userEmail?: string | null;
  applicationsCount: number;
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
  const [searchQuery, setSearchQuery] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const featuredJobs = useMemo(
    () => assignUniqueFeaturedImages(homeSections.popular, 6),
    [homeSections.popular]
  );

  const greetingName = userName
    ? getFirstName(userName)
    : userEmail
      ? getFirstName(userEmail)
      : '';

  const totalCount = stats.totalJobs > 0 ? stats.totalJobs.toLocaleString() : '1,923';

  const handleSearch = () => {
    onOpenJobsPreset({ query: searchQuery.trim() });
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Crisp Navy & Blue Hero Banner matching TimeStamp Careers screenshot */}
      <section className="relative rounded-[26px] overflow-hidden bg-gradient-to-br from-[#EAF2FF] via-[#F7FAFF] to-[#DCE9FF] border border-[#DCE6F5] shadow-[0_6px_26px_rgba(7,30,70,0.06)]">
        {/* Background building image softly blended on right */}
        {!heroImgFailed && (
          <div className="absolute inset-y-0 right-0 w-[62%] pointer-events-none select-none overflow-hidden">
            <img
              src="/images/hero_global_careers.jpg"
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#F2F7FF] via-[#F2F7FF]/75 to-transparent" />
          </div>
        )}

        {/* Decorative bottom navy wave ribbon */}
        <div
          aria-hidden="true"
          className="absolute -bottom-10 -right-10 w-[55%] h-24 rounded-full bg-[#071E46] rotate-[-4deg] opacity-95 pointer-events-none"
        />

        <div className="relative z-10 p-5 sm:p-7 space-y-4">
          <div className="space-y-1.5 max-w-[85%]">
            <h1 className="font-display text-[32px] sm:text-[38px] font-extrabold text-[#071E46] leading-[1.08] tracking-tight">
              {greetingName ? (
                <>
                  Hello, <span className="text-[#1250D8]">{greetingName}</span>
                </>
              ) : (
                <>
                  Find your next <span className="text-[#1250D8]">opportunity.</span>
                </>
              )}
            </h1>
            <p className="text-[15px] sm:text-[16px] font-medium text-[#2A3F66]">
              {greetingName
                ? 'Find your next opportunity.'
                : 'Verified international jobs, scholarships, and work visa guidance.'}
            </p>
            <div className="w-24 h-1 rounded-full bg-[#1250D8]/80 mt-1" aria-hidden="true" />
          </div>

          {/* Floating pill search bar with dark navy Search button */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch();
            }}
            className="w-full rounded-full bg-white border border-[#D4DFEE] shadow-[0_6px_22px_rgba(7,30,70,0.08)] p-1.5 pl-4 flex items-center gap-2"
          >
            <Search size={20} className="text-[#071E46] shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${totalCount} jobs...`}
              aria-label="Search jobs"
              className="flex-1 min-w-0 bg-transparent text-[15px] text-[#071E46] placeholder:text-[#6B7A93] focus:outline-none py-2"
            />
            <button
              type="submit"
              className="min-h-[44px] px-6 py-2 rounded-full bg-[#071E46] hover:bg-[#0D2F6B] text-white text-[14px] font-bold shrink-0 transition-colors cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* 2x2 Quick Action Cards matching screenshot exactly */}
      <section aria-label="Quick actions" className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <button
          type="button"
          onClick={() => onNavigateTab('account', 2)}
          className="relative overflow-hidden rounded-[20px] bg-white border border-[#E1E8F2] shadow-[0_4px_16px_rgba(7,30,70,0.06)] hover:shadow-[0_6px_22px_rgba(7,30,70,0.10)] p-4 pl-5 flex items-center gap-3.5 text-left transition-all cursor-pointer"
        >
          <span className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-[#1250D8]" />
          <span className="w-12 h-12 rounded-full bg-[#EEF4FF] text-[#1250D8] flex items-center justify-center shrink-0">
            <UserIcon size={23} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-[15px] font-extrabold text-[#071E46]">My Profile</p>
            <p className="text-[12.5px] text-[#5B6B84] truncate">
              {userName ? 'View & edit profile' : 'Finish profile'}
            </p>
          </div>
          <span className="w-7 h-7 rounded-full bg-[#EEF4FF] text-[#1250D8] flex items-center justify-center shrink-0">
            <ChevronRight size={16} />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('account', 0)}
          className="relative overflow-hidden rounded-[20px] bg-white border border-[#E1E8F2] shadow-[0_4px_16px_rgba(7,30,70,0.06)] hover:shadow-[0_6px_22px_rgba(7,30,70,0.10)] p-4 pl-5 flex items-center gap-3.5 text-left transition-all cursor-pointer"
        >
          <span className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-[#071E46]" />
          <span className="w-12 h-12 rounded-full bg-[#E9F0FA] text-[#071E46] flex items-center justify-center shrink-0">
            <Briefcase size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-[15px] font-extrabold text-[#071E46]">My Applications</p>
            <p className="text-[12.5px] text-[#5B6B84] truncate">{applicationsCount} submitted</p>
          </div>
          <span className="w-7 h-7 rounded-full bg-[#EEF4FF] text-[#1250D8] flex items-center justify-center shrink-0">
            <ChevronRight size={16} />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('scholarships')}
          className="relative overflow-hidden rounded-[20px] bg-white border border-[#E1E8F2] shadow-[0_4px_16px_rgba(7,30,70,0.06)] hover:shadow-[0_6px_22px_rgba(7,30,70,0.10)] p-4 pl-5 flex items-center gap-3.5 text-left transition-all cursor-pointer"
        >
          <span className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-[#6D28D9]" />
          <span className="w-12 h-12 rounded-full bg-[#F1ECFF] text-[#5B32C4] flex items-center justify-center shrink-0">
            <GraduationCap size={23} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-[15px] font-extrabold text-[#071E46]">Scholarships</p>
            <p className="text-[12.5px] text-[#5B6B84] truncate">Apply in app</p>
          </div>
          <span className="w-7 h-7 rounded-full bg-[#EEF4FF] text-[#1250D8] flex items-center justify-center shrink-0">
            <ChevronRight size={16} />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onOpenJobsPreset({})}
          className="relative overflow-hidden rounded-[20px] bg-white border border-[#E1E8F2] shadow-[0_4px_16px_rgba(7,30,70,0.06)] hover:shadow-[0_6px_22px_rgba(7,30,70,0.10)] p-4 pl-5 flex items-center gap-3.5 text-left transition-all cursor-pointer"
        >
          <span className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-[#EA580C]" />
          <span className="w-12 h-12 rounded-full bg-[#FFF2E2] text-[#C2640C] flex items-center justify-center shrink-0">
            <Briefcase size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-[15px] font-extrabold text-[#071E46]">Open Jobs</p>
            <p className="text-[12.5px] text-[#5B6B84] truncate">
              {stats.totalJobs > 0 ? `${stats.totalJobs.toLocaleString()}+ vacancies` : '2000+ vacancies'}
            </p>
          </div>
          <span className="w-7 h-7 rounded-full bg-[#EEF4FF] text-[#1250D8] flex items-center justify-center shrink-0">
            <ChevronRight size={16} />
          </span>
        </button>
      </section>

      {/* Top Opportunities */}
      <section className="space-y-3">
        <SectionHeader
          title="Top opportunities"
          actionLabel="Explore"
          onAction={() => onOpenJobsPreset({})}
        />

        {isLoadingJobs && homeSections.popular.length === 0 ? (
          <div className="rounded-[20px] bg-white border border-[#E1E8F2] p-8 flex items-center justify-center gap-2.5 text-[#5B6B84] text-[14px]">
            <Loader2 size={20} className="animate-spin text-[#1250D8]" />
            <span>Loading verified opportunities…</span>
          </div>
        ) : (
          <div className="space-y-3">
            {homeSections.popular.slice(0, 6).map((job) => (
              <JobCard
                key={job.id}
                job={job}
                isSaved={savedIds.has(job.id)}
                isApplied={appliedIds.has(job.id)}
                onOpen={() => onOpenJobDetail(job)}
                onToggleSave={() => onToggleSaveJob(job)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Featured Visual Roles */}
      {featuredJobs.length > 0 && (
        <section className="space-y-3">
          <SectionHeader
            title="Featured sectors"
            subtitle="Roles in high demand globally"
            actionLabel="See all"
            onAction={() => onOpenJobsPreset({})}
          />
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {featuredJobs.map(({ job, imageUrl, imageAlt }) => (
              <button
                key={job.id}
                type="button"
                onClick={() => onOpenJobDetail(job)}
                className="w-[210px] shrink-0 rounded-[20px] bg-white border border-[#E1E8F2] shadow-[0_4px_14px_rgba(7,30,70,0.05)] overflow-hidden text-left hover:border-[#1250D8]/40 transition-colors cursor-pointer"
              >
                <div className="w-full h-[116px] bg-[#EEF4FF] overflow-hidden">
                  <img
                    src={imageUrl}
                    alt={imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3 space-y-0.5">
                  <p className="font-display text-[13.5px] font-bold text-[#071E46] line-clamp-1">
                    {job.title}
                  </p>
                  <p className="text-[11.5px] text-[#5B6B84] truncate">
                    {job.destinationCountry}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Popular Destinations */}
      <section className="space-y-3">
        <SectionHeader
          title="Popular destinations"
          actionLabel="All countries"
          onAction={() => onOpenJobsPreset({})}
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {DESTINATION_INFO.slice(0, 6).map((dest) => (
            <button
              key={dest.name}
              type="button"
              onClick={() => onOpenJobsPreset({ country: dest.name })}
              className="rounded-[18px] bg-white border border-[#E1E8F2] hover:border-[#1250D8] p-3 text-left flex items-center gap-2.5 transition-colors cursor-pointer"
            >
              <span className="text-[22px] leading-none shrink-0" aria-hidden="true">
                {dest.flag}
              </span>
              <div className="min-w-0">
                <p className="font-display text-[13px] font-bold text-[#071E46] truncate">
                  {dest.name}
                </p>
                <p className="text-[11px] text-[#5B6B84] truncate">{dest.note}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Popular Categories */}
      <section className="space-y-3">
        <SectionHeader
          title="Browse by category"
          actionLabel="Visa sponsored"
          onAction={() => onOpenJobsPreset({ visaFilter: 'any_sponsored' })}
        />
        <div className="flex flex-wrap gap-2">
          {POPULAR_CATEGORIES_HOME.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onOpenJobsPreset({ category: cat })}
              className="px-3.5 py-2 rounded-full bg-white border border-[#D4DFEE] hover:border-[#1250D8] hover:bg-[#EEF4FF] text-[12.5px] font-semibold text-[#071E46] transition-colors cursor-pointer"
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Scholarships Highlight */}
      <section className="space-y-3">
        <SectionHeader
          title="Official scholarships"
          actionLabel="View all"
          onAction={() => onNavigateTab('scholarships')}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {OFFICIAL_SCHOLARSHIP_PORTALS.slice(0, 2).map((sch) => (
            <button
              key={sch.id}
              type="button"
              onClick={() => onOpenScholarship(sch)}
              className="rounded-[20px] bg-white border border-[#E1E8F2] hover:border-[#6D28D9]/50 p-4 text-left space-y-1.5 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-[#F1ECFF] text-[#5B32C4] flex items-center justify-center shrink-0">
                  <GraduationCap size={16} />
                </span>
                <span className="text-[11px] font-bold text-[#5B32C4] truncate">
                  {sch.fundingType}
                </span>
              </div>
              <p className="font-display text-[14px] font-bold text-[#071E46] line-clamp-2">
                {sch.title}
              </p>
              <p className="text-[12px] text-[#5B6B84] truncate">
                {sch.provider} · {sch.country}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Hiring Employers CTA */}
      <section className="rounded-[24px] bg-[#071E46] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#93C5FD]">
            <Building2 size={15} />
            <span>For Employers &amp; Recruiters</span>
          </div>
          <h2 className="font-display text-[19px] font-extrabold leading-tight">
            Hire verified global talent
          </h2>
          <p className="text-[13px] text-[#CBD5E1] leading-[19px]">
            Register your company or send a hiring enquiry for healthcare, logistics, hospitality, and tech roles.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateTab('account', 4)}
            className="min-h-[44px] px-5 py-2 rounded-full bg-white text-[#071E46] hover:bg-[#EEF4FF] text-[13px] font-bold transition-colors cursor-pointer"
          >
            Employer Portal
          </button>
          <button
            type="button"
            onClick={onOpenHiringEnquiry}
            className="min-h-[44px] px-5 py-2 rounded-full border border-white/35 text-white hover:bg-white/10 text-[13px] font-bold transition-colors cursor-pointer"
          >
            Hiring Enquiry
          </button>
        </div>
      </section>

      {/* Visa Quick Strip */}
      <button
        type="button"
        onClick={() => onNavigateTab('visa')}
        className="w-full rounded-[20px] bg-[#EEF4FF] border border-[#C7D7EE] p-4 flex items-center justify-between gap-3 text-left hover:bg-[#E4EEFF] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-10 h-10 rounded-full bg-[#071E46] text-white flex items-center justify-center shrink-0">
            <Globe2 size={19} />
          </span>
          <div className="min-w-0">
            <p className="font-display text-[14.5px] font-bold text-[#071E46]">
              Work Visa &amp; Relocation Guide
            </p>
            <p className="text-[12px] text-[#5B6B84] truncate">
              Official pathways, document checklists &amp; country guides
            </p>
          </div>
        </div>
        <ChevronRight size={18} className="text-[#1250D8] shrink-0" />
      </button>

      <ContactBrandCard onNotice={onNotice} />
    </div>
  );
}
