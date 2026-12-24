import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { DESTINATION_COUNTRIES, EMPLOYMENT_TYPES, EXPERIENCE_LEVELS, JOB_CATEGORIES, JobRecord } from '../types';
import { JobCard } from './JobCard';

interface JobsMarketplaceProps {
  jobs: JobRecord[];
  onSelectJob: (job: JobRecord) => void;
  heading?: string;
  subheading?: string;
  initialCategory?: string;
  initialCountry?: string;
}

export function JobsMarketplace({
  jobs,
  onSelectJob,
  heading = 'Find your next opportunity.',
  subheading = 'Search international jobs across healthcare, hospitality, engineering, logistics and more.',
  initialCategory = 'All',
  initialCountry = 'All',
}: JobsMarketplaceProps) {
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(initialCountry !== 'All');
  const [country, setCountry] = useState(initialCountry);
  const [category, setCategory] = useState(initialCategory);
  const [experience, setExperience] = useState('All');
  const [employmentType, setEmploymentType] = useState('All');
  const [minSalary, setMinSalary] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const minSal = Number(minSalary);
    return jobs.filter((job) => {
      if (country !== 'All' && job.destinationCountry !== country) return false;
      if (category !== 'All' && job.category !== category) return false;
      if (experience !== 'All' && job.experienceLevel !== experience) return false;
      if (employmentType !== 'All' && job.employmentType !== employmentType) return false;
      if (minSalary && Number.isFinite(minSal) && (job.salaryMax ?? job.salaryMin ?? 0) < minSal) return false;
      if (!q) return true;
      return (
        job.title.toLowerCase().includes(q) ||
        job.companyName.toLowerCase().includes(q) ||
        job.destinationCountry.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q) ||
        job.category.toLowerCase().includes(q)
      );
    });
  }, [jobs, query, country, category, experience, employmentType, minSalary]);

  const activeFiltersCount =
    (country !== 'All' ? 1 : 0) +
    (category !== 'All' ? 1 : 0) +
    (experience !== 'All' ? 1 : 0) +
    (employmentType !== 'All' ? 1 : 0) +
    (minSalary ? 1 : 0);

  const clearFilters = () => {
    setCountry('All');
    setCategory('All');
    setExperience('All');
    setEmploymentType('All');
    setMinSalary('');
    setQuery('');
  };

  return (
    <div className="space-y-6">
      {/* Screenshot-inspired soft blush rounded search prompt card */}
      <section className="bg-[#EBE2E2] rounded-[28px] p-6 sm:p-8 text-center space-y-5">
        <div className="max-w-xl mx-auto space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#242124] leading-tight text-balance">
            {heading}
          </h2>
          <p className="text-sm text-[#5E575D]">{subheading}</p>
        </div>

        <div className="max-w-2xl mx-auto flex items-center gap-2 bg-white rounded-full pl-5 pr-2 py-2 shadow-sm">
          <Search className="w-5 h-5 text-[#777078] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search job title, country, or category"
            className="flex-1 min-w-0 bg-transparent text-sm text-[#242124] placeholder:text-[#777078] outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#777078] hover:text-[#242124] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            aria-label="Toggle filters"
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
              showFilters || activeFiltersCount > 0
                ? 'bg-[#A94F68] text-white'
                : 'bg-[#9C7D81] text-white hover:bg-[#A94F68]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>

        {showFilters && (
          <div className="max-w-4xl mx-auto bg-white rounded-[22px] p-5 text-left grid sm:grid-cols-2 lg:grid-cols-5 gap-3 shadow-sm">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#777078]">Destination</label>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full h-10 rounded-xl bg-[#F7F5F5] px-3 text-xs font-medium text-[#242124] outline-none"
              >
                <option value="All">All countries</option>
                {DESTINATION_COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#777078]">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-10 rounded-xl bg-[#F7F5F5] px-3 text-xs font-medium text-[#242124] outline-none"
              >
                <option value="All">All categories</option>
                {JOB_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#777078]">Experience</label>
              <select
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full h-10 rounded-xl bg-[#F7F5F5] px-3 text-xs font-medium text-[#242124] outline-none"
              >
                <option value="All">Any experience</option>
                {EXPERIENCE_LEVELS.map((e) => (
                  <option key={e} value={e}>
                    {e}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#777078]">Job type</label>
              <select
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
                className="w-full h-10 rounded-xl bg-[#F7F5F5] px-3 text-xs font-medium text-[#242124] outline-none"
              >
                <option value="All">Any type</option>
                {EMPLOYMENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#777078]">Min salary (annual)</label>
              <input
                type="number"
                min={0}
                value={minSalary}
                onChange={(e) => setMinSalary(e.target.value)}
                placeholder="e.g., 30000"
                className="w-full h-10 rounded-xl bg-[#F7F5F5] px-3 text-xs font-medium text-[#242124] tabular-nums outline-none"
              />
            </div>
            {activeFiltersCount > 0 && (
              <div className="sm:col-span-2 lg:col-span-5 flex justify-end">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-semibold text-[#A94F68] hover:text-[#8D3E54] cursor-pointer"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Quick horizontal category filter bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {['All', 'Healthcare and Nursing', 'Hospitality and Hotels', 'Driving and Logistics', 'IT and Technology', 'Caregiving', 'Warehouse and General Labour'].map(
          (cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-[#A94F68] text-white'
                  : 'bg-white text-[#554F56] border border-[#EBE2E2] hover:border-[#D9BFC2]'
              }`}
            >
              {cat === 'All' ? 'All Roles' : cat}
            </button>
          )
        )}
      </div>

      {/* Results header */}
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-medium text-[#777078]">
          Showing <span className="font-bold text-[#242124] tabular-nums">{filtered.length}</span> opportunities
        </p>
        {activeFiltersCount > 0 && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-semibold text-[#A94F68] cursor-pointer"
          >
            Reset ({activeFiltersCount})
          </button>
        )}
      </div>

      {/* Job grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-10 text-center space-y-3">
          <h3 className="font-display text-lg font-semibold text-[#242124]">No matching jobs found</h3>
          <p className="text-sm text-[#777078]">Try adjusting your search keywords or destination filters.</p>
          <button
            type="button"
            onClick={clearFilters}
            className="rounded-full bg-[#A94F68] text-white font-semibold text-sm px-6 py-2.5 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((job) => (
            <JobCard key={job.id} job={job} onOpen={onSelectJob} />
          ))}
        </div>
      )}
    </div>
  );
}
