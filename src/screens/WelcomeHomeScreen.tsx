import {
  Briefcase,
  Building2,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  Loader2,
  Search,
  User as UserIcon,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { getFirstName, INTERNATIONAL_COUNTRIES } from '../data/constants';
import { JobCard } from '../components/JobCard';
import type {
  AccountSectionIndex,
  AppTab,
  JobDatabaseSections,
  JobRecord,
  ScholarshipRecord,
  SeedDatasetStats,
} from '../types/models';

const QUICK_CATEGORY_CHIPS = [
  'All',
  'Healthcare',
  'Tech',
  'Finance',
  'Hospitality',
  'Logistics',
  'Engineering',
  'Caregiving',
];

export function WelcomeHomeScreen({
  userName,
  userEmail,
  applicationsCount,
  isLoadingJobs,
  stats,
  allJobs,
  homeSections,
  savedIds,
  appliedIds,
  onNavigateTab,
  onOpenJobsPreset,
  onOpenJobDetail,
  onToggleSaveJob,
}: {
  userName?: string | null;
  userEmail?: string | null;
  applicationsCount: number;
  isLoadingJobs: boolean;
  stats: SeedDatasetStats;
  allJobs: JobRecord[];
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
  onOpenScholarship?: (scholarship: ScholarshipRecord) => void;
  onOpenHiringEnquiry?: () => void;
  onNotice?: (msg: string) => void;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('All countries');
  const [activeCategory, setActiveCategory] = useState('All');

  const isSignedIn = Boolean(userName || userEmail);
  const greetingName = userName
    ? getFirstName(userName)
    : userEmail
      ? getFirstName(userEmail)
      : '';

  const filteredHomeJobs = useMemo(() => {
    const source = allJobs.length > 0 ? allJobs : homeSections.popular;
    if (activeCategory === 'All') return source;
    const cat = activeCategory.toLowerCase();
    return source.filter((job) =>
      `${job.category} ${job.industry || ''} ${job.title}`.toLowerCase().includes(cat)
    );
  }, [allJobs, homeSections.popular, activeCategory]);

  const displayedCount =
    activeCategory === 'All' && stats.totalJobs > 0
      ? stats.totalJobs
      : filteredHomeJobs.length;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onOpenJobsPreset({
      query: searchQuery.trim(),
      country: selectedCountry === 'All countries' ? 'All' : selectedCountry,
      category: activeCategory === 'All' ? 'All' : activeCategory,
    });
  };

  return (
    <div className="space-y-5 pb-6">
      {/* Exact Hero Card matching Screenshot_20261230_132535_Chrome */}
      <section className="relative rounded-[28px] overflow-hidden bg-gradient-to-br from-[#F7FAFE] via-[#F2F6FC] to-[#E6EEF9] border border-[#E1E9F4] shadow-[0_6px_26px_rgba(7,30,70,0.05)] p-5 sm:p-7">
        {/* Subtle geometric architectural motif on right */}
        <svg
          aria-hidden="true"
          viewBox="0 0 260 320"
          className="absolute right-0 top-0 h-full w-[58%] pointer-events-none select-none opacity-65"
          preserveAspectRatio="xMaxYMid slice"
        >
          <polygon points="100,40 260,0 260,320 100,320" fill="#DDE6F3" fillOpacity="0.45" />
          <polygon points="145,110 260,72 260,320 145,320" fill="#CFDCEE" fillOpacity="0.42" />
          <line x1="145" y1="110" x2="260" y2="72" stroke="#C1D1E8" strokeWidth="1" />
          <line x1="145" y1="145" x2="260" y2="112" stroke="#C1D1E8" strokeWidth="1" />
          <line x1="145" y1="180" x2="260" y2="152" stroke="#C1D1E8" strokeWidth="1" />
          <line x1="145" y1="215" x2="260" y2="192" stroke="#C1D1E8" strokeWidth="1" />
          <line x1="145" y1="250" x2="260" y2="232" stroke="#C1D1E8" strokeWidth="1" />
        </svg>

        {/* Signature dark navy wedge along bottom-right edge */}
        <div
          aria-hidden="true"
          className="absolute -bottom-11 right-[-6%] w-[72%] h-14 bg-[#071E46] rotate-[-5deg] pointer-events-none"
        />

        <div className="relative z-10 space-y-4">
          <div className="space-y-2.5">
            <h1 className="font-display text-[32px] sm:text-[38px] font-extrabold text-[#071E46] leading-[1.08] tracking-tight">
              {isSignedIn ? (
                <>
                  Hello, <span className="text-[#1250D8]">{greetingName}</span>
                </>
              ) : (
                <>
                  Find your next
                  <br />
                  opportunity
                </>
              )}
            </h1>
            <p className="text-[15.5px] sm:text-[16px] font-medium text-[#3B4C6B] leading-[1.45] max-w-[34ch]">
              {isSignedIn
                ? 'Find your next opportunity.'
                : 'Verified jobs, scholarships, and visa pathways processed inside TimeStamp Careers.'}
            </p>
            <div className="w-36 h-[3.5px] rounded-full bg-[#1250D8]" aria-hidden="true" />
          </div>

          {/* Stacked White Search Box matching screenshot */}
          <form
            onSubmit={handleSearch}
            className="rounded-[24px] bg-white border border-[#E1E8F2] shadow-[0_10px_28px_rgba(7,30,70,0.08)] p-3 space-y-1.5"
          >
            <div className="flex items-center gap-3 px-2.5 py-2 border-b border-[#E6ECF5]">
              <Search size={20} className="text-[#071E46] shrink-0" aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 2000+ vacancies..."
                aria-label="Search vacancies"
                className="flex-1 min-w-0 bg-transparent text-[15.5px] text-[#071E46] placeholder:text-[#6B7A93] focus:outline-none py-1"
              />
            </div>

            <div className="relative px-1">
              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                aria-label="Select country"
                className="w-full appearance-none bg-transparent px-1.5 py-3 pr-9 text-[15.5px] font-medium text-[#071E46] focus:outline-none cursor-pointer"
              >
                <option value="All countries">All countries</option>
                {INTERNATIONAL_COUNTRIES.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={19}
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#475B7A]"
                aria-hidden="true"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[50px] rounded-full bg-[#071E46] hover:bg-[#0D2F6B] text-white text-[15.5px] font-bold transition-colors cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Signed-in 2x2 Quick Action Cards (matches IMG-20261230-WA0003) */}
      {isSignedIn && (
        <section aria-label="Quick actions" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onNavigateTab('account', 2)}
            className="relative overflow-hidden rounded-[20px] bg-white border border-[#E1E8F2] shadow-[0_4px_14px_rgba(7,30,70,0.05)] p-4 pl-5 flex items-center gap-3 text-left cursor-pointer"
          >
            <span className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-[#1250D8]" />
            <span className="w-11 h-11 rounded-full bg-[#EEF4FF] text-[#1250D8] flex items-center justify-center shrink-0">
              <UserIcon size={21} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-[14.5px] font-extrabold text-[#071E46]">My Profile</p>
              <p className="text-[12px] text-[#5B6B84] truncate">View &amp; edit profile</p>
            </div>
            <ChevronRight size={17} className="text-[#1250D8] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('account', 0)}
            className="relative overflow-hidden rounded-[20px] bg-white border border-[#E1E8F2] shadow-[0_4px_14px_rgba(7,30,70,0.05)] p-4 pl-5 flex items-center gap-3 text-left cursor-pointer"
          >
            <span className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-[#071E46]" />
            <span className="w-11 h-11 rounded-full bg-[#E9F0FA] text-[#071E46] flex items-center justify-center shrink-0">
              <Briefcase size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-[14.5px] font-extrabold text-[#071E46]">My Applications</p>
              <p className="text-[12px] text-[#5B6B84] truncate">{applicationsCount} submitted</p>
            </div>
            <ChevronRight size={17} className="text-[#1250D8] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('scholarships')}
            className="relative overflow-hidden rounded-[20px] bg-white border border-[#E1E8F2] shadow-[0_4px_14px_rgba(7,30,70,0.05)] p-4 pl-5 flex items-center gap-3 text-left cursor-pointer"
          >
            <span className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-[#6D28D9]" />
            <span className="w-11 h-11 rounded-full bg-[#F1ECFF] text-[#5B32C4] flex items-center justify-center shrink-0">
              <GraduationCap size={21} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-[14.5px] font-extrabold text-[#071E46]">Scholarships</p>
              <p className="text-[12px] text-[#5B6B84] truncate">Apply in app</p>
            </div>
            <ChevronRight size={17} className="text-[#1250D8] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onOpenJobsPreset({})}
            className="relative overflow-hidden rounded-[20px] bg-white border border-[#E1E8F2] shadow-[0_4px_14px_rgba(7,30,70,0.05)] p-4 pl-5 flex items-center gap-3 text-left cursor-pointer"
          >
            <span className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-[#EA580C]" />
            <span className="w-11 h-11 rounded-full bg-[#FFF2E2] text-[#C2640C] flex items-center justify-center shrink-0">
              <Building2 size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-[14.5px] font-extrabold text-[#071E46]">Open Jobs</p>
              <p className="text-[12px] text-[#5B6B84] truncate">
                {stats.totalJobs > 0 ? `${stats.totalJobs.toLocaleString()}+ vacancies` : '2000+ vacancies'}
              </p>
            </div>
            <ChevronRight size={17} className="text-[#1250D8] shrink-0" />
          </button>
        </section>
      )}

      {/* Horizontal Category Pills matching screenshot */}
      <div className="flex gap-2.5 overflow-x-auto no-scrollbar py-0.5">
        {QUICK_CATEGORY_CHIPS.map((cat) => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`min-h-[42px] px-5 py-2 rounded-full text-[14.5px] font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#071E46] border-[#071E46] text-white shadow-sm'
                  : 'bg-white border-[#DCE5F2] text-[#071E46] hover:border-[#1250D8]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Count Line matching screenshot ("1,923 open roles") */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <p className="text-[14.5px] font-semibold text-[#5B6B84] tabular-nums">
          {displayedCount.toLocaleString()} open roles
        </p>
        <button
          type="button"
          onClick={() =>
            onOpenJobsPreset({
              category: activeCategory === 'All' ? 'All' : activeCategory,
            })
          }
          className="text-[13px] font-bold text-[#1250D8] hover:text-[#071E46] cursor-pointer"
        >
          View all &rsaquo;
        </button>
      </div>

      {/* Open Roles List matching screenshot */}
      {isLoadingJobs && filteredHomeJobs.length === 0 ? (
        <div className="rounded-[22px] bg-white border border-[#E1E8F2] p-8 flex items-center justify-center gap-2.5 text-[#5B6B84] text-[14px]">
          <Loader2 size={20} className="animate-spin text-[#1250D8]" />
          <span>Loading open roles…</span>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredHomeJobs.slice(0, 12).map((job) => (
            <JobCard
              key={job.id}
              job={job}
              isSaved={savedIds.has(job.id)}
              isApplied={appliedIds.has(job.id)}
              onOpen={() => onOpenJobDetail(job)}
              onToggleSave={() => onToggleSaveJob(job)}
            />
          ))}

          {filteredHomeJobs.length > 12 && (
            <button
              type="button"
              onClick={() =>
                onOpenJobsPreset({
                  category: activeCategory === 'All' ? 'All' : activeCategory,
                })
              }
              className="w-full min-h-[48px] rounded-full border border-[#C7D7EE] bg-white hover:bg-[#EEF4FF] text-[#071E46] text-[14px] font-bold transition-colors cursor-pointer"
            >
              Browse all {filteredHomeJobs.length.toLocaleString()} roles
            </button>
          )}
        </div>
      )}
    </div>
  );
}
