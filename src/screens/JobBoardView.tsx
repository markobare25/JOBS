import {
  BellRing,
  Briefcase,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  List,
  Loader2,
  MapPin,
  MessageCircle,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  APP_CONSTANTS,
  INTERNATIONAL_COUNTRIES,
  JOB_CATEGORIES,
} from '../data/constants';
import { JobCard } from '../components/JobCard';
import type { JobFilterState, JobRecord } from '../types/models';

const POPULAR_SEARCHES = [
  'Nursing',
  'Caregiving',
  'Farming',
  'Driving',
  'Warehouse',
  'Hospitality',
  'IT',
];

const SIDEBAR_JOB_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Permanent',
  'Temporary',
  'Internship',
];

const SIDEBAR_EXPERIENCE = [
  'No Experience / Entry',
  'Entry Level (0–1 yr)',
  '1–3 years',
  '3–5 years',
  '5+ years',
  'Senior / Lead',
];

export function JobBoardView({
  filters,
  filteredJobs,
  isLoadingJobs,
  visiblePageCount,
  savedIds,
  savedCount,
  onUpdateFilters,
  onClearFilters,
  onLoadMore,
  onMoreDetails,
  onToggleSaveJob,
  onOpenFeeGuide,
  onSaveAlert,
}: {
  filters: JobFilterState;
  filteredJobs: JobRecord[];
  isLoadingJobs?: boolean;
  visiblePageCount: number;
  savedIds: Set<string>;
  savedCount: number;
  onUpdateFilters: (patch: Partial<JobFilterState>) => void;
  onClearFilters: () => void;
  onLoadMore: () => void;
  onMoreDetails: (job: JobRecord) => void;
  onToggleSaveJob: (job: JobRecord) => void;
  onOpenFeeGuide?: () => void;
  onSaveAlert?: (label: string) => void;
}) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [openJobType, setOpenJobType] = useState(true);
  const [openExp, setOpenExp] = useState(true);
  const [openVisa, setOpenVisa] = useState(true);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [alertLabel, setAlertLabel] = useState('');

  const pageLimit = Math.max(12, visiblePageCount * APP_CONSTANTS.JOBS_PER_PAGE);
  const visibleJobs = useMemo(() => filteredJobs.slice(0, pageLimit), [filteredJobs, pageLimit]);

  const activeFilterCount =
    (filters.employmentType !== 'All' ? 1 : 0) +
    (filters.experience !== 'All' ? 1 : 0) +
    (filters.visaFilter !== 'all' ? 1 : 0) +
    (filters.internshipsOnly ? 1 : 0) +
    (filters.savedOnly ? 1 : 0) +
    (filters.category !== 'All' ? 1 : 0) +
    (filters.country !== 'All' ? 1 : 0);

  const openAlert = () => {
    const parts: string[] = [];
    if (filters.query.trim()) parts.push(filters.query.trim());
    if (filters.category !== 'All') parts.push(filters.category);
    if (filters.country !== 'All') parts.push(`in ${filters.country}`);
    setAlertLabel(parts.join(' · ') || 'New international jobs');
    setShowAlertModal(true);
  };

  const FilterPanelContent = (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-[15px] font-bold text-[#0F172A]">Filter</h2>
        <button
          type="button"
          onClick={onClearFilters}
          className="text-[12px] font-semibold text-[#DC2626] hover:text-[#B91C1C] cursor-pointer"
        >
          Clear filter
        </button>
      </div>

      {/* Job type checkboxes */}
      <div className="border-t border-[#F1F5F9] pt-3">
        <button
          type="button"
          onClick={() => setOpenJobType((v) => !v)}
          className="w-full flex items-center justify-between text-[13px] font-semibold text-[#0F172A] mb-2.5 cursor-pointer"
        >
          <span>Job type</span>
          {openJobType ? (
            <ChevronUp size={15} className="text-[#64748B]" />
          ) : (
            <ChevronDown size={15} className="text-[#64748B]" />
          )}
        </button>
        {openJobType && (
          <div className="grid grid-cols-2 gap-y-2 gap-x-2">
            {SIDEBAR_JOB_TYPES.map((type) => {
              const checked = filters.employmentType === type;
              return (
                <label
                  key={type}
                  className="flex items-center gap-2 text-[12.5px] text-[#334155] cursor-pointer select-none"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      onUpdateFilters({ employmentType: checked ? 'All' : type })
                    }
                    className="w-4 h-4 rounded border-[#CBD5E1] accent-[#2563EB] cursor-pointer shrink-0"
                  />
                  <span className="truncate">{type}</span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Experience checkboxes */}
      <div className="border-t border-[#F1F5F9] pt-3">
        <button
          type="button"
          onClick={() => setOpenExp((v) => !v)}
          className="w-full flex items-center justify-between text-[13px] font-semibold text-[#0F172A] mb-2.5 cursor-pointer"
        >
          <span>Experience</span>
          {openExp ? (
            <ChevronUp size={15} className="text-[#64748B]" />
          ) : (
            <ChevronDown size={15} className="text-[#64748B]" />
          )}
        </button>
        {openExp && (
          <div className="space-y-2">
            {SIDEBAR_EXPERIENCE.map((exp) => {
              const checked = filters.experience === exp;
              return (
                <label
                  key={exp}
                  className="flex items-center gap-2 text-[12.5px] text-[#334155] cursor-pointer select-none"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onUpdateFilters({ experience: checked ? 'All' : exp })}
                    className="w-4 h-4 rounded border-[#CBD5E1] accent-[#2563EB] cursor-pointer shrink-0"
                  />
                  <span className="truncate">{exp}</span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Work & Visa options */}
      <div className="border-t border-[#F1F5F9] pt-3">
        <button
          type="button"
          onClick={() => setOpenVisa((v) => !v)}
          className="w-full flex items-center justify-between text-[13px] font-semibold text-[#0F172A] mb-2.5 cursor-pointer"
        >
          <span>Options</span>
          {openVisa ? (
            <ChevronUp size={15} className="text-[#64748B]" />
          ) : (
            <ChevronDown size={15} className="text-[#64748B]" />
          )}
        </button>
        {openVisa && (
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-[12.5px] text-[#334155] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={filters.visaFilter === 'any_sponsored'}
                onChange={() =>
                  onUpdateFilters({
                    visaFilter:
                      filters.visaFilter === 'any_sponsored' ? 'all' : 'any_sponsored',
                  })
                }
                className="w-4 h-4 rounded border-[#CBD5E1] accent-[#2563EB] cursor-pointer shrink-0"
              />
              <span>Visa sponsored</span>
            </label>
            <label className="flex items-center gap-2 text-[12.5px] text-[#334155] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={filters.internshipsOnly}
                onChange={() =>
                  onUpdateFilters({ internshipsOnly: !filters.internshipsOnly })
                }
                className="w-4 h-4 rounded border-[#CBD5E1] accent-[#2563EB] cursor-pointer shrink-0"
              />
              <span>Internships &amp; trainee</span>
            </label>
            <label className="flex items-center gap-2 text-[12.5px] text-[#334155] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={filters.savedOnly}
                onChange={() => onUpdateFilters({ savedOnly: !filters.savedOnly })}
                className="w-4 h-4 rounded border-[#CBD5E1] accent-[#2563EB] cursor-pointer shrink-0"
              />
              <span>Saved jobs ({savedCount})</span>
            </label>
          </div>
        )}
      </div>

      {/* Category quick selector */}
      <div className="border-t border-[#F1F5F9] pt-3 space-y-1.5">
        <span className="block text-[13px] font-semibold text-[#0F172A]">Category</span>
        <select
          value={filters.category}
          onChange={(e) => onUpdateFilters({ category: e.target.value })}
          aria-label="Filter by category"
          className="w-full rounded-lg border border-[#D5DCE6] bg-white px-2.5 py-2 text-[12.5px] text-[#0F172A] focus:border-[#2563EB] focus:outline-none cursor-pointer"
        >
          <option value="All">All categories</option>
          {JOB_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Application Process Guide Card */}
      <div className="border-t border-[#F1F5F9] pt-4">
        <div className="rounded-xl bg-[#F8FAFC] border border-[#E6EAF0] p-3.5 space-y-2.5">
          <div className="flex items-start gap-2">
            <MessageCircle size={16} className="text-[#2563EB] shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="text-[12.5px] font-bold text-[#0F172A]">Simple Application Steps</p>
              <p className="text-[11.5px] text-[#64748B] leading-[16px]">
                Click <strong>More Details</strong> on any job, then <strong>APPLY NOW</strong> to
                complete your details and accept the USD {APP_CONSTANTS.AGENCY_FEE_USD.toFixed(2)}{' '}
                agency fee on WhatsApp.
              </p>
            </div>
          </div>
          {onOpenFeeGuide && (
            <button
              type="button"
              onClick={onOpenFeeGuide}
              className="w-full min-h-[36px] rounded-lg border border-[#DBEAFE] bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] text-[12px] font-semibold transition-colors cursor-pointer"
            >
              Check fee in your currency
            </button>
          )}
        </div>
      </div>

      {onSaveAlert && (
        <button
          type="button"
          onClick={openAlert}
          className="w-full min-h-[36px] rounded-lg border border-[#E6EAF0] bg-white hover:bg-[#F8FAFC] text-[#334155] text-[12px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <BellRing size={14} className="text-[#2563EB]" />
          <span>Save this search</span>
        </button>
      )}
    </div>
  );

  return (
    <div className="w-full">
      {/* Horizontal Clean White Search Bar Band (strictly matching reference screenshot) */}
      <section className="w-full bg-white border-b border-[#E6EAF0]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-4 space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
            }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_0.85fr_auto] gap-2.5"
          >
            <div className="relative">
              <Search
                size={16}
                className="text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="text"
                value={filters.query}
                onChange={(e) => onUpdateFilters({ query: e.target.value })}
                placeholder="Job title, keyword, or company"
                data-testid="jobs_search_input"
                className="w-full h-[42px] rounded-lg border border-[#D5DCE6] bg-white pl-9 pr-8 text-[13.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
              />
              {filters.query && (
                <button
                  type="button"
                  onClick={() => onUpdateFilters({ query: '' })}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#0F172A] cursor-pointer"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="relative">
              <MapPin
                size={16}
                className="text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <select
                value={filters.country}
                onChange={(e) => onUpdateFilters({ country: e.target.value })}
                aria-label="Country or location"
                className="w-full h-[42px] appearance-none rounded-lg border border-[#D5DCE6] bg-white pl-9 pr-8 text-[13.5px] text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15 cursor-pointer"
              >
                <option value="All">Anywhere / All countries</option>
                {INTERNATIONAL_COUNTRIES.map((country) => (
                  <option key={country} value={country}>
                    {country === 'United Arab Emirates' ? 'Dubai / United Arab Emirates' : country}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={15}
                className="text-[#64748B] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
            </div>

            <div className="relative">
              <Briefcase
                size={16}
                className="text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <select
                value={filters.category}
                onChange={(e) => onUpdateFilters({ category: e.target.value })}
                aria-label="Job category"
                className="w-full h-[42px] appearance-none rounded-lg border border-[#D5DCE6] bg-white pl-9 pr-8 text-[13.5px] text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15 cursor-pointer"
              >
                <option value="All">All categories</option>
                {JOB_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={15}
                className="text-[#64748B] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
            </div>

            <div className="relative">
              <SlidersHorizontal
                size={15}
                className="text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <select
                value={filters.sort}
                onChange={(e) =>
                  onUpdateFilters({
                    sort: e.target.value as JobFilterState['sort'],
                  })
                }
                aria-label="Sort by"
                className="w-full h-[42px] appearance-none rounded-lg border border-[#D5DCE6] bg-white pl-9 pr-8 text-[13.5px] text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15 cursor-pointer"
              >
                <option value="newest">Sort by: Latest</option>
                <option value="recommended">Recommended</option>
                <option value="salary_high">Highest salary</option>
                <option value="salary_low">Lowest salary</option>
              </select>
              <ChevronDown
                size={15}
                className="text-[#64748B] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
            </div>

            <button
              type="submit"
              className="h-[42px] px-6 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Popular searches strip matching reference */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-[12px] font-medium text-[#64748B] whitespace-nowrap shrink-0">
              Popular searches:
            </span>
            {POPULAR_SEARCHES.map((term) => {
              const active = filters.query.toLowerCase() === term.toLowerCase();
              return (
                <button
                  key={term}
                  type="button"
                  onClick={() => onUpdateFilters({ query: active ? '' : term })}
                  className={`px-2.5 py-1 rounded-md text-[12px] font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1D4ED8]'
                      : 'bg-[#F8FAFC] border-[#E6EAF0] text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]'
                  }`}
                >
                  {term}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main 2-Column Workspace: Left Filters Sidebar + Right Job Grid */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-5 lg:py-6 flex flex-col lg:flex-row gap-5 lg:gap-6 items-start">
        {/* Desktop Left Filter Sidebar */}
        <aside className="hidden lg:block w-[264px] shrink-0 rounded-xl bg-white border border-[#E6EAF0] shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-4 sticky top-[84px]">
          {FilterPanelContent}
        </aside>

        {/* Right Job Listings Column */}
        <div className="flex-1 min-w-0 w-full space-y-4">
          {/* Top Status & View Toggle Bar */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <p className="text-[13.5px] text-[#64748B] truncate tabular-nums">
                <strong className="font-bold text-[#0F172A]">
                  {filteredJobs.length.toLocaleString()}
                </strong>{' '}
                {filters.query.trim() ? `${filters.query.trim()} ` : ''}jobs found
              </p>

              {/* Mobile Filter Drawer Button */}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                data-testid="toggle_filters_button"
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D5DCE6] bg-white text-[12px] font-semibold text-[#0F172A] shrink-0 cursor-pointer"
              >
                <SlidersHorizontal size={13} className="text-[#2563EB]" />
                <span>Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-1 rounded-lg border border-[#E6EAF0] bg-white p-0.5 shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-[#EFF6FF] text-[#2563EB]'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <LayoutGrid size={16} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-[#EFF6FF] text-[#2563EB]'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <List size={16} />
              </button>
            </div>
          </div>

          {isLoadingJobs && visibleJobs.length === 0 ? (
            <div className="rounded-xl bg-white border border-[#E6EAF0] p-12 flex items-center justify-center gap-2.5 text-[#64748B] text-[14px]">
              <Loader2 size={20} className="animate-spin text-[#2563EB]" />
              <span>Loading open positions…</span>
            </div>
          ) : visibleJobs.length === 0 ? (
            <div className="rounded-xl bg-white border border-[#E6EAF0] p-10 text-center space-y-3">
              <h3 className="font-display text-[16px] font-bold text-[#0F172A]">
                No matching jobs found
              </h3>
              <p className="text-[13px] text-[#64748B]">
                Try clearing a filter or broadening your keyword or country selection.
              </p>
              <button
                type="button"
                onClick={onClearFilters}
                className="min-h-[40px] px-5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-semibold transition-colors cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'
                    : 'space-y-3'
                }
              >
                {visibleJobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    viewMode={viewMode}
                    isSaved={savedIds.has(job.id)}
                    onMoreDetails={() => onMoreDetails(job)}
                    onToggleSave={() => onToggleSaveJob(job)}
                  />
                ))}
              </div>

              {visibleJobs.length < filteredJobs.length && (
                <div className="pt-2 flex justify-center">
                  <button
                    type="button"
                    data-testid="load_more_jobs_button"
                    onClick={onLoadMore}
                    className="min-h-[42px] px-7 rounded-lg border border-[#D5DCE6] bg-white hover:bg-[#EFF6FF] hover:border-[#BFDBFE] hover:text-[#1D4ED8] text-[#0F172A] text-[13.5px] font-semibold transition-colors cursor-pointer"
                  >
                    Load more jobs ({(filteredJobs.length - visibleJobs.length).toLocaleString()}{' '}
                    remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#0F172A]/40 backdrop-blur-[2px] flex justify-end"
          onClick={() => setMobileFiltersOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Filters"
        >
          <div
            className="w-full max-w-[320px] h-full bg-white shadow-xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#E6EAF0]">
              <span className="font-display text-[15px] font-bold text-[#0F172A]">Filters</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="w-8 h-8 rounded-lg hover:bg-[#F1F5F9] flex items-center justify-center text-[#64748B] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">{FilterPanelContent}</div>
            <div className="p-4 border-t border-[#E6EAF0]">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full min-h-[42px] rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13.5px] font-semibold cursor-pointer"
              >
                Show {filteredJobs.length.toLocaleString()} jobs
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Save Search Alert Modal */}
      {showAlertModal && onSaveAlert && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/40 flex items-center justify-center p-4"
          onClick={() => setShowAlertModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-xl bg-white border border-[#E6EAF0] p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-[17px] font-bold text-[#0F172A]">Save Search Alert</h3>
            <label className="block space-y-1">
              <span className="block text-[12px] font-medium text-[#334155]">Alert name</span>
              <input
                type="text"
                value={alertLabel}
                onChange={(e) => setAlertLabel(e.target.value)}
                className="w-full rounded-lg border border-[#D5DCE6] px-3 py-2.5 text-[13.5px] text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </label>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAlertModal(false)}
                className="px-4 py-2 rounded-lg text-[13px] font-medium text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (alertLabel.trim()) {
                    onSaveAlert(alertLabel.trim());
                    setShowAlertModal(false);
                  }
                }}
                className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-semibold cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
