import { BellRing, Bookmark, Filter, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  APP_CONSTANTS,
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
  INTERNATIONAL_COUNTRIES,
  JOB_CATEGORIES,
} from '../data/constants';
import { FilterChipButton, SimpleSelectField } from '../components/Common';
import { JobCard } from '../components/JobCard';
import type { JobFilterState, JobRecord, SeedDatasetStats } from '../types/models';

export function OpportunityHubScreen({
  filters,
  filteredJobs,
  stats,
  visiblePageCount,
  recentlyViewedJobs,
  savedIds,
  appliedIds,
  savedCount,
  onUpdateFilters,
  onClearFilters,
  onLoadMore,
  onOpenJobDetail,
  onToggleSaveJob,
  onSaveAlert,
}: {
  filters: JobFilterState;
  filteredJobs: JobRecord[];
  stats: SeedDatasetStats;
  visiblePageCount: number;
  recentlyViewedJobs: JobRecord[];
  savedIds: Set<string>;
  appliedIds: Set<string>;
  savedCount: number;
  onUpdateFilters: (patch: Partial<JobFilterState>) => void;
  onClearFilters: () => void;
  onLoadMore: () => void;
  onOpenJobDetail: (job: JobRecord) => void;
  onToggleSaveJob: (job: JobRecord) => void;
  onSaveAlert: (label: string) => void;
}) {
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const [showAlertDialog, setShowAlertDialog] = useState(false);
  const [alertLabel, setAlertLabel] = useState('');

  const pageLimit = visiblePageCount * APP_CONSTANTS.JOBS_PER_PAGE;
  const visibleJobs = useMemo(() => filteredJobs.slice(0, pageLimit), [filteredJobs, pageLimit]);

  const sortLabel =
    filters.sort === 'salary_high'
      ? 'Highest Salary'
      : filters.sort === 'salary_low'
        ? 'Lowest Salary'
        : filters.sort === 'recommended'
          ? 'Recommended'
          : 'Newest / Popular';

  const openSaveAlertDialog = () => {
    const parts: string[] = [];
    if (filters.query.trim()) parts.push(filters.query.trim());
    if (filters.category !== 'All') parts.push(filters.category);
    if (filters.country !== 'All') parts.push(`in ${filters.country}`);
    setAlertLabel(parts.join(' · ') || 'New international jobs');
    setShowAlertDialog(true);
  };

  return (
    <div className="space-y-4 pb-8">
      {/* Navy-tinted Search Hero */}
      <section className="rounded-[24px] bg-gradient-to-br from-[#EAF2FF] to-[#DCE9FF] border border-[#DCE6F5] p-4 sm:p-5 space-y-3">
        <div>
          <h1 className="font-display text-[23px] font-extrabold text-[#071E46] leading-[29px]">
            International Jobs
          </h1>
          <p className="text-[12.5px] text-[#475B7A] mt-0.5 tabular-nums">
            {filteredJobs.length.toLocaleString()} matching roles from {stats.totalCountries} countries
          </p>
        </div>

        <div className="relative">
          <Search
            size={18}
            className="text-[#1250D8] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={filters.query}
            onChange={(e) => onUpdateFilters({ query: e.target.value })}
            placeholder="Title, company, country, skill…"
            data-testid="jobs_search_input"
            className="w-full rounded-full bg-white pl-11 pr-10 py-3 text-[14px] text-[#071E46] placeholder:text-[#6B7A93] border border-[#D4DFEE] focus:border-[#1250D8] focus:outline-none focus:ring-2 focus:ring-[#1250D8]/15"
          />
          {filters.query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onUpdateFilters({ query: '' })}
              className="w-8 h-8 rounded-full flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 text-[#5B6B84] hover:bg-[#F4F7FC] cursor-pointer"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            data-testid="toggle_filters_button"
            onClick={() => setFiltersExpanded((prev) => !prev)}
            className="min-h-[44px] rounded-full border border-[#C7D7EE] bg-white hover:bg-[#F4F7FC] text-[#071E46] text-[13px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Filter size={16} className="text-[#1250D8]" />
            <span>{filtersExpanded ? 'Hide Filters' : 'Filters'}</span>
          </button>

          <button
            type="button"
            data-testid="create_job_alert_button"
            onClick={openSaveAlertDialog}
            className="min-h-[44px] rounded-full bg-[#071E46] hover:bg-[#0D2F6B] text-white text-[13px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <BellRing size={16} />
            <span>Save Alert</span>
          </button>
        </div>

        {filtersExpanded && (
          <div className="pt-2 space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <SimpleSelectField
                label="Destination Country"
                value={filters.country}
                options={['All', ...INTERNATIONAL_COUNTRIES]}
                onChange={(country) => onUpdateFilters({ country })}
              />
              <SimpleSelectField
                label="Category"
                value={filters.category}
                options={['All', ...JOB_CATEGORIES]}
                onChange={(category) => onUpdateFilters({ category })}
              />
              <SimpleSelectField
                label="Employment Type"
                value={filters.employmentType}
                options={['All', ...EMPLOYMENT_TYPES]}
                onChange={(employmentType) => onUpdateFilters({ employmentType })}
              />
              <SimpleSelectField
                label="Experience Level"
                value={filters.experience}
                options={['All', ...EXPERIENCE_LEVELS]}
                onChange={(experience) => onUpdateFilters({ experience })}
              />
            </div>
            <SimpleSelectField
              label="Sort By"
              value={sortLabel}
              options={['Newest / Popular', 'Recommended', 'Highest Salary', 'Lowest Salary']}
              onChange={(label) => {
                const sort =
                  label === 'Highest Salary'
                    ? 'salary_high'
                    : label === 'Lowest Salary'
                      ? 'salary_low'
                      : label === 'Recommended'
                        ? 'recommended'
                        : 'newest';
                onUpdateFilters({ sort });
              }}
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClearFilters}
                className="text-[13px] font-bold text-[#1250D8] hover:text-[#071E46] px-2 py-1 cursor-pointer"
              >
                Reset all filters
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Quick Filter Chips */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        <FilterChipButton
          label="Visa Sponsored"
          selected={filters.visaFilter === 'any_sponsored'}
          onClick={() =>
            onUpdateFilters({
              visaFilter: filters.visaFilter === 'any_sponsored' ? 'all' : 'any_sponsored',
            })
          }
        />
        <FilterChipButton
          label="Internships & Trainee"
          selected={filters.internshipsOnly}
          onClick={() => onUpdateFilters({ internshipsOnly: !filters.internshipsOnly })}
        />
        <FilterChipButton
          label={`Saved (${savedCount})`}
          selected={filters.savedOnly}
          icon={<Bookmark size={14} />}
          onClick={() => onUpdateFilters({ savedOnly: !filters.savedOnly })}
        />
      </div>

      {/* Recently Viewed */}
      {recentlyViewedJobs.length > 0 && !filters.query.trim() && !filters.savedOnly && (
        <section className="space-y-2">
          <h2 className="text-[13px] font-bold text-[#5B6B84]">Recently Viewed</h2>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {recentlyViewedJobs.map((job) => (
              <button
                key={`recent_${job.id}`}
                type="button"
                onClick={() => onOpenJobDetail(job)}
                className="w-[210px] shrink-0 rounded-[16px] bg-white border border-[#E1E8F2] hover:border-[#1250D8] p-3 text-left transition-colors cursor-pointer"
              >
                <div className="text-[13px] font-bold text-[#071E46] truncate">{job.title}</div>
                <div className="text-[11px] text-[#5B6B84] truncate">
                  {job.companyName} · {job.destinationCountry}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Results List */}
      {visibleJobs.length === 0 ? (
        <div className="rounded-[22px] bg-white border border-[#E1E8F2] p-7 text-center space-y-3">
          <h3 className="font-display text-[16px] font-bold text-[#071E46]">
            No matching jobs found
          </h3>
          <p className="text-[13px] text-[#5B6B84]">
            Try adjusting your search keywords or resetting filters.
          </p>
          <button
            type="button"
            onClick={onClearFilters}
            className="min-h-[44px] px-6 rounded-full bg-[#071E46] hover:bg-[#0D2F6B] text-white text-[13px] font-bold transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              isSaved={savedIds.has(job.id)}
              isApplied={appliedIds.has(job.id)}
              onToggleSave={() => onToggleSaveJob(job)}
              onOpen={() => onOpenJobDetail(job)}
            />
          ))}

          {visibleJobs.length < filteredJobs.length && (
            <button
              type="button"
              data-testid="load_more_jobs_button"
              onClick={onLoadMore}
              className="w-full min-h-[48px] rounded-full border border-[#C7D7EE] bg-white hover:bg-[#EEF4FF] text-[#071E46] text-[14px] font-bold transition-colors cursor-pointer"
            >
              Load more ({filteredJobs.length - visibleJobs.length} remaining)
            </button>
          )}
        </div>
      )}

      {/* Save Alert Dialog */}
      {showAlertDialog && (
        <div
          className="fixed inset-0 z-50 bg-[#071E46]/45 flex items-center justify-center p-4"
          onClick={() => setShowAlertDialog(false)}
        >
          <div
            className="w-full max-w-sm rounded-[24px] bg-white border border-[#E1E8F2] p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-[18px] font-bold text-[#071E46]">Save Job Alert</h3>
            <label className="block">
              <span className="block text-[12px] font-semibold text-[#071E46] mb-1">Alert name</span>
              <input
                type="text"
                value={alertLabel}
                onChange={(e) => setAlertLabel(e.target.value)}
                className="w-full rounded-[14px] border border-[#D4DFEE] px-3.5 py-3 text-[14px] text-[#071E46] focus:border-[#1250D8] focus:outline-none"
              />
            </label>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAlertDialog(false)}
                className="px-4 py-2.5 rounded-full text-[13px] font-semibold text-[#5B6B84] hover:bg-[#F4F7FC] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (alertLabel.trim()) {
                    onSaveAlert(alertLabel.trim());
                    setShowAlertDialog(false);
                  }
                }}
                className="px-5 py-2.5 rounded-full bg-[#071E46] text-white text-[13px] font-bold hover:bg-[#0D2F6B] cursor-pointer"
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
