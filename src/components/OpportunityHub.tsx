import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BellPlus,
  Bookmark,
  Briefcase,
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Flag,
  Globe2,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  CompanyDirectoryRecord,
  DiscoveryTab,
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
  INDUSTRIES,
  INTERNATIONAL_COUNTRIES,
  JOB_CATEGORIES,
  JobRecord,
  OFFICIAL_SCHOLARSHIP_PORTALS,
  QUALIFICATION_LEVELS,
  ScholarshipRecord,
} from '../types';
import {
  filterAndSortJobs,
  JOBS_PER_PAGE,
} from '../lib/jobDatabase';
import { isSafeHttpUrl } from '../lib/validation';
import { JobCard } from './JobCard';
import { ReportListingModal } from './ReportListingModal';

interface OpportunityHubProps {
  allJobs: JobRecord[];
  allSeedCompanies?: CompanyDirectoryRecord[];
  firestoreScholarships?: ScholarshipRecord[];
  firestoreCompanies?: CompanyDirectoryRecord[];
  jobsLoading?: boolean;
  initialTab?: DiscoveryTab;
  initialCategory?: string;
  initialCountry?: string;
  initialQuery?: string;
  initialVisaOnly?: boolean;
  initialWorkMode?: string;
  initialExperience?: string;
  recommendedCategory?: string;
  recommendedCountry?: string;
  savedIds?: Set<string>;
  reporterId?: string;
  reporterEmail?: string;
  onSelectJob: (job: JobRecord) => void;
  onApplyJob?: (job: JobRecord) => void;
  onToggleSave?: (item: {
    opportunityId: string;
    opportunityType: 'job' | 'scholarship' | 'internship' | 'company';
    title: string;
    organization: string;
    country: string;
    url?: string;
    sourceName?: string;
  }) => void;
}

interface JobAlertCriteria {
  id: string;
  label: string;
  q: string;
  country: string;
  category: string;
  visaFilter: 'all' | 'any_sponsored' | 'confirmed' | 'subject_to_eligibility' | 'unconfirmed';
  createdAt: string;
}

const RECENT_STORAGE_KEY = 'terralink_recently_viewed_jobs_v1';
const ALERTS_STORAGE_KEY = 'terralink_job_alerts_v1';

const TABS: { key: DiscoveryTab; label: string; icon: React.ElementType }[] = [
  { key: 'jobs', label: 'Jobs', icon: Briefcase },
  { key: 'visa', label: 'Visa Sponsorship', icon: Globe2 },
  { key: 'internships', label: 'Internships', icon: Sparkles },
  { key: 'companies', label: 'Companies', icon: Building2 },
  { key: 'scholarships', label: 'Scholarships', icon: Award },
];

function loadRecentlyViewed(): JobRecord[] {
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 12) : [];
  } catch {
    return [];
  }
}

function loadJobAlerts(): JobAlertCriteria[] {
  try {
    const raw = window.localStorage.getItem(ALERTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 12) : [];
  } catch {
    return [];
  }
}

export function OpportunityHub({
  allJobs,
  allSeedCompanies = [],
  firestoreScholarships = [],
  firestoreCompanies = [],
  jobsLoading = false,
  initialTab = 'jobs',
  initialCategory = 'All',
  initialCountry = 'All',
  initialQuery = '',
  initialVisaOnly = false,
  initialWorkMode = 'All',
  initialExperience = 'All',
  recommendedCategory,
  recommendedCountry,
  savedIds = new Set(),
  reporterId,
  reporterEmail,
  onSelectJob,
  onApplyJob,
  onToggleSave,
}: OpportunityHubProps) {
  const [activeTab, setActiveTab] = useState<DiscoveryTab>(initialTab);
  const [queryInput, setQueryInput] = useState(initialQuery);
  const [showFilters, setShowFilters] = useState(
    initialCountry !== 'All' || initialCategory !== 'All' || initialVisaOnly || initialWorkMode !== 'All' || initialExperience !== 'All'
  );
  const [country, setCountry] = useState(initialCountry);
  const [city, setCity] = useState('');
  const [industry, setIndustry] = useState('All');
  const [category, setCategory] = useState(initialCategory);
  const [qualification, setQualification] = useState('All');
  const [experience, setExperience] = useState(initialExperience);
  const [employmentType, setEmploymentType] = useState('All');
  const [workMode, setWorkMode] = useState(initialWorkMode);
  const [minSalary, setMinSalary] = useState('');
  const [visaFilter, setVisaFilter] = useState<
    'all' | 'any_sponsored' | 'confirmed' | 'subject_to_eligibility' | 'unconfirmed'
  >(initialVisaOnly || initialTab === 'visa' ? 'any_sponsored' : 'all');
  const [sortBy, setSortBy] = useState<'newest' | 'recommended' | 'salary_high' | 'salary_low'>('newest');
  const [savedOnly, setSavedOnly] = useState(false);
  const [page, setPage] = useState(1);

  const [recentlyViewed, setRecentlyViewed] = useState<JobRecord[]>(() => loadRecentlyViewed());
  const [jobAlerts, setJobAlerts] = useState<JobAlertCriteria[]>(() => loadJobAlerts());
  const [showAlertsModal, setShowAlertsModal] = useState(false);
  const [alertNotice, setAlertNotice] = useState('');

  const [reportTarget, setReportTarget] = useState<{
    id: string;
    title: string;
    sourceName?: string;
  } | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
    if (initialTab === 'visa' || initialVisaOnly) {
      setVisaFilter('any_sponsored');
    } else {
      setVisaFilter('all');
    }
    setPage(1);
  }, [initialTab, initialVisaOnly]);

  useEffect(() => {
    setCategory(initialCategory);
    setPage(1);
  }, [initialCategory]);

  useEffect(() => {
    setCountry(initialCountry);
    setPage(1);
  }, [initialCountry]);

  useEffect(() => {
    setQueryInput(initialQuery);
    setPage(1);
  }, [initialQuery]);

  useEffect(() => {
    setWorkMode(initialWorkMode);
    setPage(1);
  }, [initialWorkMode]);

  useEffect(() => {
    setExperience(initialExperience);
    setPage(1);
  }, [initialExperience]);

  const effectiveVisaFilter = activeTab === 'visa' ? (visaFilter === 'all' ? 'any_sponsored' : visaFilter) : visaFilter;

  const filteredJobs = useMemo(() => {
    const base = savedOnly ? allJobs.filter((j) => savedIds.has(j.id)) : allJobs;
    return filterAndSortJobs(base, {
      q: queryInput,
      country,
      city,
      category,
      industry,
      employmentType,
      experience,
      qualification,
      workMode,
      minSalary,
      visaFilter: effectiveVisaFilter,
      internshipsOnly: activeTab === 'internships',
      sort: sortBy,
      recommendedCategory,
      recommendedCountry,
    });
  }, [
    allJobs,
    savedOnly,
    savedIds,
    queryInput,
    country,
    city,
    category,
    industry,
    employmentType,
    experience,
    qualification,
    workMode,
    minSalary,
    effectiveVisaFilter,
    activeTab,
    sortBy,
    recommendedCategory,
    recommendedCountry,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / JOBS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pageJobs = useMemo(() => {
    const start = (safePage - 1) * JOBS_PER_PAGE;
    return filteredJobs.slice(start, start + JOBS_PER_PAGE);
  }, [filteredJobs, safePage]);

  const totalVisaCount = useMemo(
    () =>
      allJobs.filter(
        (j) => j.visaSponsorship || j.sponsorshipStatus === 'confirmed' || j.sponsorshipStatus === 'subject_to_eligibility'
      ).length,
    [allJobs]
  );

  const trackRecentlyViewed = (job: JobRecord) => {
    setRecentlyViewed((prev) => {
      const next = [job, ...prev.filter((item) => item.id !== job.id)].slice(0, 12);
      try {
        window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // non-fatal
      }
      return next;
    });
    onSelectJob(job);
  };

  const handleSaveAlert = () => {
    const parts = [
      queryInput.trim(),
      category !== 'All' ? category : '',
      country !== 'All' ? country : '',
      effectiveVisaFilter !== 'all' ? 'Visa Sponsorship' : '',
    ].filter(Boolean);
    const label = parts.length > 0 ? parts.join(' · ') : 'All International Jobs';
    const nextAlert: JobAlertCriteria = {
      id: `alert-${Date.now()}`,
      label,
      q: queryInput.trim(),
      country,
      category,
      visaFilter: effectiveVisaFilter,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const updated = [nextAlert, ...jobAlerts.filter((a) => a.label !== label)].slice(0, 12);
    setJobAlerts(updated);
    try {
      window.localStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
    setAlertNotice(`Saved job alert: "${label}"`);
  };

  const removeAlert = (id: string) => {
    const updated = jobAlerts.filter((a) => a.id !== id);
    setJobAlerts(updated);
    try {
      window.localStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const applyAlert = (alert: JobAlertCriteria) => {
    setQueryInput(alert.q);
    setCountry(alert.country);
    setCategory(alert.category);
    setVisaFilter(alert.visaFilter);
    setActiveTab(alert.visaFilter !== 'all' ? 'visa' : 'jobs');
    setPage(1);
    setShowAlertsModal(false);
  };

  const allScholarships = useMemo(() => {
    const merged = [...firestoreScholarships.filter((s) => s.active), ...OFFICIAL_SCHOLARSHIP_PORTALS];
    const q = queryInput.trim().toLowerCase();
    return merged.filter((sch) => {
      if (country !== 'All' && !sch.country.toLowerCase().includes(country.toLowerCase())) return false;
      if (
        qualification !== 'All' &&
        !sch.qualificationLevel.toLowerCase().includes(qualification.split(' ')[0].toLowerCase())
      ) {
        return false;
      }
      if (!q) return true;
      return (
        sch.title.toLowerCase().includes(q) ||
        sch.provider.toLowerCase().includes(q) ||
        sch.country.toLowerCase().includes(q) ||
        sch.coverage.toLowerCase().includes(q)
      );
    });
  }, [firestoreScholarships, queryInput, country, qualification]);

  const allCompanies = useMemo(() => {
    const merged = [...firestoreCompanies, ...allSeedCompanies];
    const q = queryInput.trim().toLowerCase();
    return merged.filter((co) => {
      if (country !== 'All' && co.country !== country) return false;
      if (industry !== 'All' && co.industry !== industry) return false;
      if (!q) return true;
      return (
        co.name.toLowerCase().includes(q) ||
        co.country.toLowerCase().includes(q) ||
        co.industry.toLowerCase().includes(q)
      );
    });
  }, [firestoreCompanies, allSeedCompanies, queryInput, country, industry]);

  const activeFiltersCount =
    (country !== 'All' ? 1 : 0) +
    (city ? 1 : 0) +
    (industry !== 'All' ? 1 : 0) +
    (category !== 'All' ? 1 : 0) +
    (qualification !== 'All' ? 1 : 0) +
    (experience !== 'All' ? 1 : 0) +
    (employmentType !== 'All' ? 1 : 0) +
    (workMode !== 'All' ? 1 : 0) +
    (minSalary ? 1 : 0) +
    (savedOnly ? 1 : 0) +
    (effectiveVisaFilter !== 'all' ? 1 : 0);

  const clearFilters = () => {
    setCountry('All');
    setCity('');
    setIndustry('All');
    setCategory('All');
    setQualification('All');
    setExperience('All');
    setEmploymentType('All');
    setWorkMode('All');
    setMinSalary('');
    setVisaFilter('all');
    setSavedOnly(false);
    setQueryInput('');
    setSortBy('newest');
    setPage(1);
    if (activeTab === 'visa') setActiveTab('jobs');
  };

  const isJobTab = activeTab === 'jobs' || activeTab === 'visa' || activeTab === 'internships';

  // Generate compact pagination window
  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    const start = Math.max(1, safePage - 2);
    const end = Math.min(totalPages, safePage + 2);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }, [safePage, totalPages]);

  return (
    <div className="space-y-6">
      {/* Blush search hero */}
      <section className="bg-[#EBE2E2] rounded-[28px] p-5 sm:p-8 space-y-5">
        <div className="text-center max-w-2xl mx-auto space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#242124] leading-tight text-balance">
            International Job Database
          </h2>
          <p className="text-sm text-[#5E575D]">
            Browse {allJobs.length.toLocaleString()} pre-loaded sourced jobs ({totalVisaCount.toLocaleString()} with visa sponsorship status noted). Instant search — works offline from external APIs.
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setActiveTab(key);
                if (key === 'visa') setVisaFilter('any_sponsored');
                else setVisaFilter('all');
                setSavedOnly(false);
                setPage(1);
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === key
                  ? 'bg-[#A94F68] text-white shadow-sm'
                  : 'bg-white text-[#554F56] hover:text-[#A94F68]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Main Search Bar */}
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="flex-1 flex items-center gap-2 bg-white rounded-full pl-5 pr-2 py-2 shadow-sm">
            <Search className="w-5 h-5 text-[#777078] shrink-0" />
            <input
              type="text"
              value={queryInput}
              onChange={(e) => {
                setQueryInput(e.target.value);
                setPage(1);
              }}
              placeholder={
                activeTab === 'scholarships'
                  ? 'Search scholarship, funding provider, or country...'
                  : activeTab === 'companies'
                  ? 'Search hiring company, industry, or country...'
                  : 'Search jobs, companies, skills or cities'
              }
              className="flex-1 min-w-0 bg-transparent text-sm text-[#242124] placeholder:text-[#777078] outline-none"
            />
            {queryInput && (
              <button
                type="button"
                onClick={() => {
                  setQueryInput('');
                  setPage(1);
                }}
                aria-label="Clear search"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#777078] hover:text-[#242124] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowFilters((p) => !p)}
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

          {isJobTab && (
            <button
              type="button"
              onClick={() => {
                const next = effectiveVisaFilter === 'all' ? 'any_sponsored' : 'all';
                setVisaFilter(next);
                if (next === 'all' && activeTab === 'visa') setActiveTab('jobs');
                setPage(1);
              }}
              className={`h-12 px-5 rounded-full text-xs font-bold whitespace-nowrap inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                effectiveVisaFilter !== 'all'
                  ? 'bg-[#354624] text-white shadow-sm'
                  : 'bg-white text-[#354624] hover:bg-[#E9EED8]'
              }`}
            >
              <Globe2 className="w-4 h-4" />
              Visa Sponsorship Jobs
            </button>
          )}
        </div>

        {/* Expanded Filter Drawer */}
        {showFilters && (
          <div className="max-w-5xl mx-auto bg-white rounded-[22px] p-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 shadow-sm text-left">
            <FilterSelect
              label="Country"
              value={country}
              onChange={(val) => {
                setCountry(val);
                setPage(1);
              }}
              options={['All', ...INTERNATIONAL_COUNTRIES]}
            />
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#777078]">City / Location</label>
              <input
                type="text"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setPage(1);
                }}
                placeholder="e.g., London, Berlin, Nairobi"
                className="w-full h-10 rounded-xl bg-[#F7F5F5] px-3 text-xs font-medium text-[#242124] outline-none"
              />
            </div>
            <FilterSelect
              label="Job Category"
              value={category}
              onChange={(val) => {
                setCategory(val);
                setPage(1);
              }}
              options={['All', ...JOB_CATEGORIES]}
            />
            <FilterSelect
              label="Industry"
              value={industry}
              onChange={(val) => {
                setIndustry(val);
                setPage(1);
              }}
              options={['All', ...INDUSTRIES]}
            />
            <FilterSelect
              label="Employment Type"
              value={employmentType}
              onChange={(val) => {
                setEmploymentType(val);
                setPage(1);
              }}
              options={['All', ...EMPLOYMENT_TYPES]}
            />
            <FilterSelect
              label="Experience Level"
              value={experience}
              onChange={(val) => {
                setExperience(val);
                setPage(1);
              }}
              options={['All', ...EXPERIENCE_LEVELS]}
            />
            <FilterSelect
              label="Qualification"
              value={qualification}
              onChange={(val) => {
                setQualification(val);
                setPage(1);
              }}
              options={['All', ...QUALIFICATION_LEVELS]}
            />
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#777078]">Work Mode</label>
              <select
                value={workMode}
                onChange={(e) => {
                  setWorkMode(e.target.value);
                  setPage(1);
                }}
                className="w-full h-10 rounded-xl bg-[#F7F5F5] px-3 text-xs font-medium text-[#242124] outline-none"
              >
                <option value="All">Any mode</option>
                <option value="remote">Remote</option>
                <option value="on-site">On-site</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#777078]">Visa Sponsorship Status</label>
              <select
                value={effectiveVisaFilter}
                onChange={(e) => {
                  setVisaFilter(
                    e.target.value as 'all' | 'any_sponsored' | 'confirmed' | 'subject_to_eligibility' | 'unconfirmed'
                  );
                  setPage(1);
                }}
                className="w-full h-10 rounded-xl bg-[#F7F5F5] px-3 text-xs font-medium text-[#242124] outline-none"
              >
                <option value="all">All sponsorship statuses</option>
                <option value="any_sponsored">Any sponsorship stated</option>
                <option value="confirmed">Confirmed sponsorship</option>
                <option value="subject_to_eligibility">Subject to eligibility</option>
                <option value="unconfirmed">Sponsorship not confirmed</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#777078]">Min Salary (annual)</label>
              <input
                type="number"
                min={0}
                value={minSalary}
                onChange={(e) => {
                  setMinSalary(e.target.value);
                  setPage(1);
                }}
                placeholder="e.g., 30000"
                className="w-full h-10 rounded-xl bg-[#F7F5F5] px-3 text-xs font-medium text-[#242124] tabular-nums outline-none"
              />
            </div>
            <div className="sm:col-span-2 flex items-end justify-end gap-2">
              {isJobTab && (
                <button
                  type="button"
                  onClick={handleSaveAlert}
                  className="h-10 px-4 rounded-full bg-[#242124] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <BellPlus className="w-3.5 h-3.5" />
                  Save Alert
                </button>
              )}
              {activeFiltersCount > 0 && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="h-10 px-4 rounded-full bg-[#F1DCE8] text-[#A94F68] text-xs font-semibold cursor-pointer"
                >
                  Clear filters ({activeFiltersCount})
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {alertNotice && (
        <div className="bg-[#E9EED8] rounded-2xl px-4 py-3 text-xs font-semibold text-[#354624] flex items-center justify-between gap-3">
          <span>{alertNotice}</span>
          <button type="button" onClick={() => setAlertNotice('')} className="cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* JOBS, VISA SPONSORSHIP & INTERNSHIPS */}
      {isJobTab && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[#777078]">
              Showing{' '}
              <span className="font-bold text-[#242124] tabular-nums">
                {filteredJobs.length === 0 ? 0 : (safePage - 1) * JOBS_PER_PAGE + 1}–
                {Math.min(safePage * JOBS_PER_PAGE, filteredJobs.length)}
              </span>{' '}
              of{' '}
              <span className="font-bold text-[#242124] tabular-nums">
                {filteredJobs.length.toLocaleString()}
              </span>{' '}
              {activeTab === 'visa'
                ? 'visa sponsorship opportunities'
                : activeTab === 'internships'
                ? 'internships, apprenticeships & graduate roles'
                : 'jobs'}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSortBy('newest');
                  setSavedOnly(false);
                  setPage(1);
                }}
                className={`h-9 px-3.5 rounded-full text-xs font-semibold cursor-pointer ${
                  sortBy === 'newest' && !savedOnly
                    ? 'bg-[#242124] text-white'
                    : 'bg-white border border-[#EBE2E2] text-[#554F56]'
                }`}
              >
                Newest
              </button>
              <button
                type="button"
                onClick={() => {
                  setSortBy('recommended');
                  setSavedOnly(false);
                  setPage(1);
                }}
                className={`h-9 px-3.5 rounded-full text-xs font-semibold cursor-pointer ${
                  sortBy === 'recommended' && !savedOnly
                    ? 'bg-[#242124] text-white'
                    : 'bg-white border border-[#EBE2E2] text-[#554F56]'
                }`}
              >
                Recommended
              </button>
              {savedIds.size > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSavedOnly((p) => !p);
                    setPage(1);
                  }}
                  className={`h-9 px-3.5 rounded-full text-xs font-semibold cursor-pointer ${
                    savedOnly
                      ? 'bg-[#A94F68] text-white'
                      : 'bg-white border border-[#EBE2E2] text-[#554F56]'
                  }`}
                >
                  Saved ({savedIds.size})
                </button>
              )}
              <select
                aria-label="Sort jobs"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as 'newest' | 'recommended' | 'salary_high' | 'salary_low');
                  setPage(1);
                }}
                className="h-9 rounded-full bg-white border border-[#EBE2E2] px-3 text-xs font-semibold text-[#242124] outline-none cursor-pointer"
              >
                <option value="newest">Sort: Newest</option>
                <option value="recommended">Sort: Recommended</option>
                <option value="salary_high">Salary: High to Low</option>
                <option value="salary_low">Salary: Low to High</option>
              </select>
              <button
                type="button"
                onClick={() => setShowAlertsModal(true)}
                className="h-9 px-3 rounded-full bg-white border border-[#EBE2E2] text-xs font-semibold text-[#242124] inline-flex items-center gap-1 cursor-pointer"
              >
                <BellPlus className="w-3.5 h-3.5 text-[#A94F68]" />
                Alerts ({jobAlerts.length})
              </button>
            </div>
          </div>

          {effectiveVisaFilter !== 'all' && (
            <div className="rounded-2xl bg-[#E9EED8] p-4 text-xs text-[#354624] leading-relaxed">
              Sponsorship status is taken directly from the employer or original source. Always confirm current visa terms directly with the employer — Terralink Careers never guarantees visa approval.
            </div>
          )}

          {jobsLoading && allJobs.length === 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-[24px] border border-[#EBE2E2] p-4 space-y-3 animate-pulse"
                >
                  <div className="aspect-[16/10] w-full rounded-[18px] bg-[#EBE2E2]" />
                  <div className="h-4 bg-[#EBE2E2] rounded-full w-3/4" />
                  <div className="h-3 bg-[#F7F5F5] rounded-full w-1/2" />
                  <div className="h-10 bg-[#EBE2E2] rounded-full w-full mt-4" />
                </div>
              ))}
            </div>
          ) : pageJobs.length === 0 ? (
            <EmptyBox
              title="No matching jobs found"
              subtitle="Try broadening your country, category, or search keywords."
              onReset={clearFilters}
            />
          ) : (
            <>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {pageJobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    onOpen={trackRecentlyViewed}
                    onApplyClick={(j) => {
                      trackRecentlyViewed(j);
                      if (onApplyJob) onApplyJob(j);
                    }}
                    isSaved={savedIds.has(job.id)}
                    onToggleSave={
                      onToggleSave
                        ? (j) =>
                            onToggleSave({
                              opportunityId: j.id,
                              opportunityType: activeTab === 'internships' ? 'internship' : 'job',
                              title: j.title,
                              organization: j.companyName,
                              country: j.destinationCountry,
                              url: j.sourceUrl,
                              sourceName: j.sourceName,
                            })
                        : undefined
                    }
                    onReport={(j) =>
                      setReportTarget({
                        id: j.id,
                        title: j.title,
                        sourceName: j.sourceName || 'Employer Posted',
                      })
                    }
                  />
                ))}
              </div>

              {/* Pagination bar (20 jobs per page) */}
              {totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="h-10 px-4 rounded-full bg-white border border-[#EBE2E2] text-xs font-semibold text-[#242124] inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Prev
                  </button>
                  {pageNumbers[0] > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setPage(1);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="w-9 h-9 rounded-full bg-white border border-[#EBE2E2] text-xs font-semibold text-[#242124] cursor-pointer"
                    >
                      1
                    </button>
                  )}
                  {pageNumbers.map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => {
                        setPage(num);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`w-9 h-9 rounded-full text-xs font-semibold tabular-nums cursor-pointer ${
                        num === safePage
                          ? 'bg-[#A94F68] text-white'
                          : 'bg-white border border-[#EBE2E2] text-[#242124] hover:border-[#A94F68]'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                  {pageNumbers[pageNumbers.length - 1] < totalPages && (
                    <button
                      type="button"
                      onClick={() => {
                        setPage(totalPages);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-3 h-9 rounded-full bg-white border border-[#EBE2E2] text-xs font-semibold text-[#242124] tabular-nums cursor-pointer"
                    >
                      {totalPages}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => {
                      setPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="h-10 px-4 rounded-full bg-[#A94F68] text-white text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}

          {/* Recently Viewed Jobs */}
          {recentlyViewed.length > 0 && (
            <section className="pt-4 space-y-3 border-t border-[#EBE2E2]">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-[#242124] inline-flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#A94F68]" />
                  Recently Viewed Jobs
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setRecentlyViewed([]);
                    window.localStorage.removeItem(RECENT_STORAGE_KEY);
                  }}
                  className="text-xs font-semibold text-[#777078] hover:text-[#A94F68] cursor-pointer"
                >
                  Clear history
                </button>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {recentlyViewed.slice(0, 4).map((job) => (
                  <JobCard
                    key={`recent-${job.id}`}
                    job={job}
                    onOpen={trackRecentlyViewed}
                    onApplyClick={onApplyJob}
                    compact
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* SCHOLARSHIPS */}
      {activeTab === 'scholarships' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#E9EED8] p-4 text-xs text-[#354624] leading-relaxed">
            Official government, foundation, and academic scholarship databases. Always apply directly through the official scholarship portal — Terralink Careers never charges scholarship fees.
          </div>
          {allScholarships.length === 0 ? (
            <EmptyBox
              title="No scholarships match your filters"
              subtitle="Reset filters to browse all official scholarship databases."
              onReset={clearFilters}
            />
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {allScholarships.map((sch) => (
                <article
                  key={sch.id}
                  className="bg-white rounded-[24px] border border-[#EBE2E2] p-5 flex flex-col justify-between gap-4 hover:shadow-md transition-all"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#A94F68]">
                        {sch.sourceName} · {sch.country}
                      </span>
                      {onToggleSave && (
                        <button
                          type="button"
                          onClick={() =>
                            onToggleSave({
                              opportunityId: sch.id,
                              opportunityType: 'scholarship',
                              title: sch.title,
                              organization: sch.provider,
                              country: sch.country,
                              url: sch.officialUrl,
                              sourceName: sch.sourceName,
                            })
                          }
                          className={`p-1.5 rounded-full cursor-pointer ${
                            savedIds.has(sch.id) ? 'text-[#A94F68]' : 'text-[#8E868C] hover:text-[#A94F68]'
                          }`}
                          aria-label="Save scholarship"
                        >
                          <Bookmark className="w-4 h-4" fill={savedIds.has(sch.id) ? 'currentColor' : 'none'} />
                        </button>
                      )}
                    </div>
                    <h3 className="font-display text-base font-bold text-[#242124] leading-snug">{sch.title}</h3>
                    <p className="text-sm font-medium text-[#554F56]">{sch.provider}</p>
                    <div className="text-xs text-[#777078] space-y-1 pt-1">
                      <p>
                        <strong>Level:</strong> {sch.qualificationLevel}
                      </p>
                      <p>
                        <strong>Coverage:</strong> {sch.coverage}
                      </p>
                      {sch.eligibility && (
                        <p>
                          <strong>Eligibility:</strong> {sch.eligibility}
                        </p>
                      )}
                      {sch.deadline && (
                        <p>
                          <strong>Deadline:</strong> {sch.deadline}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="pt-3 border-t border-[#F0EAE9] flex items-center justify-between gap-2">
                    {isSafeHttpUrl(sch.officialUrl) && (
                      <a
                        href={sch.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 h-10 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5"
                      >
                        Official Application <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setReportTarget({ id: sch.id, title: sch.title, sourceName: sch.sourceName })
                      }
                      className="w-9 h-9 rounded-full hover:bg-[#FDF2F4] text-[#8E868C] hover:text-[#A94F68] flex items-center justify-center cursor-pointer"
                      aria-label="Report scholarship listing"
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* COMPANIES DIRECTORY */}
      {activeTab === 'companies' && (
        <div className="space-y-4">
          <p className="text-sm text-[#777078]">
            Showing <span className="font-bold text-[#242124] tabular-nums">{allCompanies.length}</span> actively recruiting companies
          </p>
          {allCompanies.length === 0 ? (
            <EmptyBox
              title="No companies found"
              subtitle="Adjust your country and industry filters."
              onReset={clearFilters}
            />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {allCompanies.slice(0, 120).map((co) => (
                <article
                  key={co.id}
                  className="bg-white rounded-[24px] border border-[#EBE2E2] p-5 flex flex-col justify-between gap-4 hover:shadow-md transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-[#F7F5F5] overflow-hidden flex items-center justify-center shrink-0">
                        {co.logoUrl && isSafeHttpUrl(co.logoUrl) ? (
                          <img
                            src={co.logoUrl}
                            alt={co.name}
                            className="w-full h-full object-contain p-1.5"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <Building2 className="w-5 h-5 text-[#A94F68]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-bold text-[#242124] truncate">{co.name}</h3>
                        <p className="text-xs text-[#777078] truncate">
                          {co.country} · {co.industry}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-[#554F56] line-clamp-2 leading-relaxed">
                      {co.description || 'Verified company actively recruiting international talent.'}
                    </p>
                    <p className="text-xs font-semibold text-[#A94F68] tabular-nums">
                      {co.vacancyCount || 1} active {co.vacancyCount === 1 ? 'listing' : 'listings'}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#F0EAE9] flex items-center justify-between gap-2">
                    {(co.careersUrl || co.website) &&
                      isSafeHttpUrl(co.careersUrl || co.website || '') && (
                        <a
                          href={co.careersUrl || co.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 h-10 rounded-full bg-[#242124] hover:bg-[#3A353A] text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5"
                        >
                          View Vacancies <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    {onToggleSave && (
                      <button
                        type="button"
                        onClick={() =>
                          onToggleSave({
                            opportunityId: co.id,
                            opportunityType: 'company',
                            title: co.name,
                            organization: co.industry,
                            country: co.country,
                            url: co.careersUrl || co.website,
                            sourceName: co.sourceName || 'Verified Directory',
                          })
                        }
                        className={`w-10 h-10 rounded-full border border-[#EBE2E2] flex items-center justify-center cursor-pointer ${
                          savedIds.has(co.id) ? 'text-[#A94F68] bg-[#FCF4F6]' : 'text-[#777078]'
                        }`}
                        aria-label="Save company"
                      >
                        <Bookmark className="w-4 h-4" fill={savedIds.has(co.id) ? 'currentColor' : 'none'} />
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Job Alerts Modal */}
      {showAlertsModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[28px] max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#242124]">Saved Job Alerts</h3>
              <button
                type="button"
                onClick={() => setShowAlertsModal(false)}
                aria-label="Close alerts"
                className="w-8 h-8 rounded-full hover:bg-[#F7F5F5] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#777078]">
              Save your current search filters for one-tap checks whenever you return to Terralink Careers.
            </p>
            <button
              type="button"
              onClick={handleSaveAlert}
              className="w-full h-10 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <BellPlus className="w-4 h-4" />
              Save Current Search as Alert
            </button>
            {jobAlerts.length === 0 ? (
              <p className="text-xs text-[#8E868C] text-center py-4">No saved alerts yet.</p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {jobAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="rounded-2xl bg-[#F7F5F5] p-3 flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => applyAlert(alert)}
                      className="text-left min-w-0 flex-1 cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-[#242124] truncate">{alert.label}</p>
                      <p className="text-[11px] text-[#777078]">Saved {alert.createdAt}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeAlert(alert.id)}
                      aria-label="Delete job alert"
                      className="w-8 h-8 rounded-full hover:bg-[#FDF2F4] text-[#8E868C] hover:text-[#A94F68] flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <ReportListingModal
        open={Boolean(reportTarget)}
        opportunityId={reportTarget?.id || ''}
        opportunityTitle={reportTarget?.title || ''}
        sourceName={reportTarget?.sourceName}
        reporterId={reporterId}
        reporterEmail={reporterEmail}
        onClose={() => setReportTarget(null)}
      />
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: string[];
}) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-semibold text-[#777078]">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-10 rounded-xl bg-[#F7F5F5] px-3 text-xs font-medium text-[#242124] outline-none"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}

function EmptyBox({ title, subtitle, onReset }: { title: string; subtitle: string; onReset: () => void }) {
  return (
    <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-10 text-center space-y-3">
      <h3 className="font-display text-lg font-semibold text-[#242124]">{title}</h3>
      <p className="text-sm text-[#777078]">{subtitle}</p>
      <button
        type="button"
        onClick={onReset}
        className="rounded-full bg-[#A94F68] text-white font-semibold text-sm px-6 py-2.5 cursor-pointer"
      >
        Reset Filters
      </button>
    </div>
  );
}
