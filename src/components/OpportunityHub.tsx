import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  Loader2,
  RefreshCw,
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
  ExternalSourceStatus,
  fetchExternalOpportunities,
  triggerOpportunitySync,
} from '../lib/api';
import { isSafeHttpUrl } from '../lib/validation';
import { JobCard } from './JobCard';
import { ReportListingModal } from './ReportListingModal';

interface OpportunityHubProps {
  firestoreJobs: JobRecord[];
  firestoreScholarships?: ScholarshipRecord[];
  firestoreCompanies?: CompanyDirectoryRecord[];
  initialTab?: DiscoveryTab;
  initialCategory?: string;
  initialCountry?: string;
  initialQuery?: string;
  initialVisaOnly?: boolean;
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
  visaOnly: boolean;
  createdAt: string;
}

const RECENT_STORAGE_KEY = 'terralink_recently_viewed_jobs_v1';
const ALERTS_STORAGE_KEY = 'terralink_job_alerts_v1';
const PAGE_SIZE = 24;

const TABS: { key: DiscoveryTab; label: string; icon: React.ElementType }[] = [
  { key: 'jobs', label: 'Jobs', icon: Briefcase },
  { key: 'visa', label: 'Visa Sponsorship', icon: Globe2 },
  { key: 'internships', label: 'Internships', icon: Sparkles },
  { key: 'companies', label: 'Companies', icon: Building2 },
  { key: 'scholarships', label: 'Scholarships', icon: Award },
];

function isExpiredDeadline(deadline: string | undefined): boolean {
  if (!deadline) return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return false;
  const today = new Date().toISOString().slice(0, 10);
  return deadline < today;
}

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
  firestoreJobs,
  firestoreScholarships = [],
  firestoreCompanies = [],
  initialTab = 'jobs',
  initialCategory = 'All',
  initialCountry = 'All',
  initialQuery = '',
  initialVisaOnly = false,
  savedIds = new Set(),
  reporterId,
  reporterEmail,
  onSelectJob,
  onApplyJob,
  onToggleSave,
}: OpportunityHubProps) {
  const [activeTab, setActiveTab] = useState<DiscoveryTab>(initialTab);
  const [queryInput, setQueryInput] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [showFilters, setShowFilters] = useState(initialCountry !== 'All' || initialCategory !== 'All' || initialVisaOnly);
  const [country, setCountry] = useState(initialCountry);
  const [city, setCity] = useState('');
  const [industry, setIndustry] = useState('All');
  const [category, setCategory] = useState(initialCategory);
  const [qualification, setQualification] = useState('All');
  const [experience, setExperience] = useState('All');
  const [employmentType, setEmploymentType] = useState('All');
  const [workMode, setWorkMode] = useState('All');
  const [minSalary, setMinSalary] = useState('');
  const [visaOnly, setVisaOnly] = useState(initialVisaOnly || initialTab === 'visa');
  const [sortBy, setSortBy] = useState<'newest' | 'salary_high' | 'salary_low'>('newest');
  const [page, setPage] = useState(1);

  const [extJobs, setExtJobs] = useState<JobRecord[]>([]);
  const [extCompanies, setExtCompanies] = useState<CompanyDirectoryRecord[]>([]);
  const [sources, setSources] = useState<ExternalSourceStatus[]>([]);
  const [lastVerifiedAt, setLastVerifiedAt] = useState('');
  const [filteredTotal, setFilteredTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalActiveJobs, setTotalActiveJobs] = useState(0);
  const [totalVisaSponsored, setTotalVisaSponsored] = useState(0);
  const [connectedSourcesCount, setConnectedSourcesCount] = useState(0);
  const [loadingFeeds, setLoadingFeeds] = useState(false);
  const [syncingFeeds, setSyncingFeeds] = useState(false);
  const [feedError, setFeedError] = useState('');
  const [syncNotice, setSyncNotice] = useState('');

  const [recentlyViewed, setRecentlyViewed] = useState<JobRecord[]>(() => loadRecentlyViewed());
  const [jobAlerts, setJobAlerts] = useState<JobAlertCriteria[]>(() => loadJobAlerts());
  const [showAlertsModal, setShowAlertsModal] = useState(false);
  const [alertNotice, setAlertNotice] = useState('');

  const [reportTarget, setReportTarget] = useState<{
    id: string;
    title: string;
    sourceName?: string;
  } | null>(null);

  const requestCounterRef = useRef(0);

  // Sync external navigation props into local state when changed
  useEffect(() => {
    setActiveTab(initialTab);
    if (initialTab === 'visa') {
      setVisaOnly(true);
    } else if (!initialVisaOnly) {
      setVisaOnly(false);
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
    setDebouncedQuery(initialQuery);
    setPage(1);
  }, [initialQuery]);

  // Debounce search text
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(queryInput.trim());
      setPage(1);
    }, 260);
    return () => window.clearTimeout(timer);
  }, [queryInput]);

  const effectiveVisaOnly = activeTab === 'visa' || visaOnly;

  const loadLiveSearch = useCallback(async () => {
    const reqId = ++requestCounterRef.current;
    setLoadingFeeds(true);
    setFeedError('');
    try {
      const data = await fetchExternalOpportunities({
        q: debouncedQuery || undefined,
        country: country !== 'All' ? country : undefined,
        city: city.trim() || undefined,
        industry: industry !== 'All' ? industry : undefined,
        category: category !== 'All' ? category : undefined,
        experience: experience !== 'All' ? experience : undefined,
        employmentType: employmentType !== 'All' ? employmentType : undefined,
        workMode: workMode !== 'All' ? workMode : undefined,
        minSalary: minSalary.trim() || undefined,
        visaSponsorship: effectiveVisaOnly || undefined,
        internships: activeTab === 'internships' || undefined,
        sort: sortBy,
        page,
        pageSize: PAGE_SIZE,
      });
      if (reqId !== requestCounterRef.current) return;
      setExtJobs(data.jobs || []);
      setExtCompanies(data.companies || []);
      setSources(data.sources || []);
      setFilteredTotal(data.filteredTotal ?? (data.jobs?.length || 0));
      setTotalPages(Math.max(1, data.totalPages ?? 1));
      setTotalActiveJobs(data.totalActiveJobs ?? 0);
      setTotalVisaSponsored(data.totalVisaSponsored ?? 0);
      setConnectedSourcesCount(data.connectedSourcesCount ?? (data.sources || []).filter((s) => s.ok).length);
      setLastVerifiedAt(data.lastVerifiedAt ? data.lastVerifiedAt.slice(0, 16).replace('T', ' ') : '');
    } catch {
      if (reqId !== requestCounterRef.current) return;
      setFeedError(
        'Live job sources are temporarily unreachable. Ensure the backend server is running and try again.'
      );
    } finally {
      if (reqId === requestCounterRef.current) {
        setLoadingFeeds(false);
      }
    }
  }, [
    activeTab,
    debouncedQuery,
    country,
    city,
    industry,
    category,
    experience,
    employmentType,
    workMode,
    minSalary,
    effectiveVisaOnly,
    sortBy,
    page,
  ]);

  useEffect(() => {
    void loadLiveSearch();
  }, [loadLiveSearch]);

  const handleManualSync = async () => {
    setSyncingFeeds(true);
    setSyncNotice('');
    try {
      const res = await triggerOpportunitySync();
      setSyncNotice(
        res.cached
          ? `Feed cache is fresh (${res.totalActiveJobs.toLocaleString()} active jobs).`
          : `Synced ${res.totalActiveJobs.toLocaleString()} active jobs (${res.totalVisaSponsored.toLocaleString()} visa-sponsored) from ${res.connectedSourcesCount} live sources.`
      );
      await loadLiveSearch();
    } catch (err) {
      setSyncNotice(err instanceof Error ? err.message : 'Unable to sync job feeds right now.');
    } finally {
      setSyncingFeeds(false);
    }
  };

  const trackRecentlyViewed = useCallback(
    (job: JobRecord) => {
      setRecentlyViewed((prev) => {
        const next = [job, ...prev.filter((item) => item.id !== job.id)].slice(0, 12);
        try {
          window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Non-fatal storage limit
        }
        return next;
      });
      onSelectJob(job);
    },
    [onSelectJob]
  );

  const handleSaveAlert = () => {
    const parts = [
      debouncedQuery || '',
      category !== 'All' ? category : '',
      country !== 'All' ? country : '',
      effectiveVisaOnly ? 'Visa Sponsorship' : '',
    ].filter(Boolean);
    const label = parts.length > 0 ? parts.join(' · ') : 'All International Jobs';
    const nextAlert: JobAlertCriteria = {
      id: `alert-${Date.now()}`,
      label,
      q: debouncedQuery,
      country,
      category,
      visaOnly: effectiveVisaOnly,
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
    setDebouncedQuery(alert.q);
    setCountry(alert.country);
    setCategory(alert.category);
    setVisaOnly(alert.visaOnly);
    setActiveTab(alert.visaOnly ? 'visa' : 'jobs');
    setPage(1);
    setShowAlertsModal(false);
  };

  // Merge verified non-sample Firestore employer jobs onto page 1 when matching active filters
  const displayedJobs = useMemo(() => {
    const employerPosted =
      page === 1
        ? firestoreJobs.filter((job) => {
            if (job.isSample || isExpiredDeadline(job.deadline)) return false;
            if (effectiveVisaOnly && !job.visaSponsorship) return false;
            if (activeTab === 'internships') {
              const isIntern =
                ['Internship', 'Apprenticeship', 'Graduate Trainee'].includes(job.employmentType) ||
                /(intern|apprentice|graduate|trainee|entry)/i.test(job.title);
              if (!isIntern) return false;
            }
            if (country !== 'All' && job.destinationCountry !== country) return false;
            if (city.trim() && !(job.city || job.location).toLowerCase().includes(city.trim().toLowerCase())) {
              return false;
            }
            if (industry !== 'All' && (job.industry || '') !== industry) return false;
            if (category !== 'All' && job.category !== category) return false;
            if (experience !== 'All' && job.experienceLevel !== experience) return false;
            if (employmentType !== 'All' && job.employmentType !== employmentType) return false;
            if (workMode !== 'All' && (job.workMode || 'on-site') !== workMode) return false;
            if (qualification !== 'All') {
              const hay = `${job.qualifications || ''} ${job.description}`.toLowerCase();
              if (!hay.includes(qualification.toLowerCase())) return false;
            }
            if (debouncedQuery) {
              const ql = debouncedQuery.toLowerCase();
              const hay = `${job.title} ${job.companyName} ${job.destinationCountry} ${job.location} ${job.category}`.toLowerCase();
              if (!hay.includes(ql)) return false;
            }
            return true;
          })
        : [];

    const filteredExt =
      qualification !== 'All'
        ? extJobs.filter((job) =>
            `${job.qualifications || ''} ${job.description}`.toLowerCase().includes(qualification.toLowerCase())
          )
        : extJobs;

    return [...employerPosted, ...filteredExt];
  }, [
    page,
    firestoreJobs,
    extJobs,
    effectiveVisaOnly,
    activeTab,
    country,
    city,
    industry,
    category,
    experience,
    employmentType,
    workMode,
    qualification,
    debouncedQuery,
  ]);

  const allScholarships = useMemo(() => {
    const merged = [...firestoreScholarships.filter((s) => s.active), ...OFFICIAL_SCHOLARSHIP_PORTALS];
    const q = debouncedQuery.toLowerCase();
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
  }, [firestoreScholarships, debouncedQuery, country, qualification]);

  const allCompanies = useMemo(() => {
    const merged = [...firestoreCompanies, ...extCompanies];
    const q = debouncedQuery.toLowerCase();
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
  }, [firestoreCompanies, extCompanies, debouncedQuery, country, industry]);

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
    (effectiveVisaOnly ? 1 : 0);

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
    setVisaOnly(false);
    setQueryInput('');
    setDebouncedQuery('');
    setSortBy('newest');
    setPage(1);
    if (activeTab === 'visa') setActiveTab('jobs');
  };

  const isJobTab = activeTab === 'jobs' || activeTab === 'visa' || activeTab === 'internships';

  return (
    <div className="space-y-6">
      {/* Blush search hero */}
      <section className="bg-[#EBE2E2] rounded-[28px] p-5 sm:p-8 space-y-5">
        <div className="text-center max-w-2xl mx-auto space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#242124] leading-tight text-balance">
            International Job Search Engine
          </h2>
          <p className="text-sm text-[#5E575D]">
            {totalActiveJobs > 0
              ? `Searching ${totalActiveJobs.toLocaleString()} active jobs (${totalVisaSponsored.toLocaleString()} explicitly stating visa sponsorship) from ${connectedSourcesCount} live sources.`
              : 'Search live international jobs, visa sponsorship roles, actively hiring companies, internships, and official scholarships.'}
          </p>
        </div>

        {/* 5 Navigation Tabs (Courses removed, Visa Sponsorship added, Scholarships retained) */}
        <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setActiveTab(key);
                setVisaOnly(key === 'visa');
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
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder={
                activeTab === 'scholarships'
                  ? 'Search scholarship, funding provider, or country...'
                  : activeTab === 'companies'
                  ? 'Search hiring company, industry, or country...'
                  : 'Search jobs, companies or keywords'
              }
              className="flex-1 min-w-0 bg-transparent text-sm text-[#242124] placeholder:text-[#777078] outline-none"
            />
            {queryInput && (
              <button
                type="button"
                onClick={() => {
                  setQueryInput('');
                  setDebouncedQuery('');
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
                const next = !effectiveVisaOnly;
                setVisaOnly(next);
                if (!next && activeTab === 'visa') setActiveTab('jobs');
                setPage(1);
              }}
              className={`h-12 px-5 rounded-full text-xs font-bold whitespace-nowrap inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                effectiveVisaOnly
                  ? 'bg-[#354624] text-white shadow-sm'
                  : 'bg-white text-[#354624] hover:bg-[#E9EED8]'
              }`}
            >
              <Globe2 className="w-4 h-4" />
              Visa Sponsorship Available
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
              label="Industry"
              value={industry}
              onChange={(val) => {
                setIndustry(val);
                setPage(1);
              }}
              options={['All', ...INDUSTRIES]}
            />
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
              label="Qualification / Education"
              value={qualification}
              onChange={(val) => {
                setQualification(val);
                setPage(1);
              }}
              options={['All', ...QUALIFICATION_LEVELS]}
            />
            <FilterSelect
              label="Experience"
              value={experience}
              onChange={(val) => {
                setExperience(val);
                setPage(1);
              }}
              options={['All', ...EXPERIENCE_LEVELS]}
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
              <label className="text-xs font-semibold text-[#777078]">Min Salary (annual)</label>
              <input
                type="number"
                min={0}
                value={minSalary}
                onChange={(e) => {
                  setMinSalary(e.target.value);
                  setPage(1);
                }}
                placeholder="e.g., 40000"
                className="w-full h-10 rounded-xl bg-[#F7F5F5] px-3 text-xs font-medium text-[#242124] tabular-nums outline-none"
              />
            </div>
            <div className="space-y-1 flex flex-col justify-end">
              <label className="inline-flex items-center gap-2 h-10 px-3 rounded-xl bg-[#E9EED8] text-[#354624] text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={effectiveVisaOnly}
                  onChange={(e) => {
                    setVisaOnly(e.target.checked);
                    if (!e.target.checked && activeTab === 'visa') setActiveTab('jobs');
                    setPage(1);
                  }}
                  className="accent-[#354624]"
                />
                Visa Sponsorship Only
              </label>
            </div>
            <div className="sm:col-span-2 flex items-end justify-end gap-2">
              {isJobTab && (
                <button
                  type="button"
                  onClick={handleSaveAlert}
                  className="h-10 px-4 rounded-full bg-[#242124] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <BellPlus className="w-3.5 h-3.5" />
                  Save Job Alert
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

      {syncNotice && (
        <div className="bg-white border border-[#EBE2E2] rounded-2xl px-4 py-3 text-xs font-medium text-[#242124] flex items-center justify-between gap-3">
          <span>{syncNotice}</span>
          <button type="button" onClick={() => setSyncNotice('')} className="text-[#A94F68] font-semibold cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Live sources status bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#777078] px-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {loadingFeeds ? (
            <span className="inline-flex items-center gap-1.5 text-[#A94F68] font-medium">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Loading live international jobs...
            </span>
          ) : feedError ? (
            <span className="text-[#8D3E54] inline-flex items-center gap-2">
              {feedError}
              <button
                type="button"
                onClick={() => void loadLiveSearch()}
                className="underline font-semibold text-[#A94F68] cursor-pointer"
              >
                Retry
              </button>
            </span>
          ) : (
            <>
              <span className="font-semibold text-[#242124]">
                Connected sources ({connectedSourcesCount})
                {lastVerifiedAt ? ` · Updated ${lastVerifiedAt} UTC` : ''}:
              </span>
              {sources
                .filter((s) => s.ok || !s.requiresKey)
                .map((s) => (
                  <span key={s.name} className={s.ok ? 'text-[#354624]' : 'text-[#8E868C]'}>
                    {s.name}: {s.ok ? s.count : 'unavailable'}
                  </span>
                ))}
            </>
          )}
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {isJobTab && (
            <button
              type="button"
              onClick={() => setShowAlertsModal(true)}
              className="inline-flex items-center gap-1 font-semibold text-[#242124] hover:text-[#A94F68] cursor-pointer"
            >
              <BellPlus className="w-3.5 h-3.5" />
              Alerts ({jobAlerts.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleManualSync()}
            disabled={syncingFeeds || loadingFeeds}
            className="inline-flex items-center gap-1 font-semibold text-[#A94F68] hover:text-[#8D3E54] cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncingFeeds ? 'animate-spin' : ''}`} />
            {syncingFeeds ? 'Syncing...' : 'Sync feeds'}
          </button>
        </div>
      </div>

      {/* JOBS, VISA SPONSORSHIP & INTERNSHIPS */}
      {isJobTab && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[#777078]">
              Showing{' '}
              <span className="font-bold text-[#242124] tabular-nums">{displayedJobs.length}</span> of{' '}
              <span className="font-bold text-[#242124] tabular-nums">
                {filteredTotal.toLocaleString()}
              </span>{' '}
              {activeTab === 'visa'
                ? 'jobs explicitly stating visa sponsorship'
                : activeTab === 'internships'
                ? 'internships, apprenticeships & graduate roles'
                : 'active international jobs'}
            </p>
            <div className="flex items-center gap-2">
              <label htmlFor="job-sort" className="text-xs font-semibold text-[#777078]">
                Sort
              </label>
              <select
                id="job-sort"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as 'newest' | 'salary_high' | 'salary_low');
                  setPage(1);
                }}
                className="h-9 rounded-full bg-white border border-[#EBE2E2] px-3 text-xs font-semibold text-[#242124] outline-none cursor-pointer"
              >
                <option value="newest">Newest first</option>
                <option value="salary_high">Salary: High to Low</option>
                <option value="salary_low">Salary: Low to High</option>
              </select>
            </div>
          </div>

          {effectiveVisaOnly && (
            <div className="rounded-2xl bg-[#E9EED8] p-4 text-xs text-[#354624] leading-relaxed">
              Showing only roles where the employer or official source explicitly states visa sponsorship or relocation visa support. Other roles are labeled &ldquo;Sponsorship not confirmed&rdquo; so nothing is ever assumed.
            </div>
          )}

          {loadingFeeds ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, idx) => (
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
          ) : feedError && displayedJobs.length === 0 ? (
            <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-10 text-center space-y-3">
              <h3 className="font-display text-lg font-semibold text-[#242124]">Could not load live jobs</h3>
              <p className="text-sm text-[#777078]">{feedError}</p>
              <button
                type="button"
                onClick={() => void loadLiveSearch()}
                className="rounded-full bg-[#A94F68] text-white font-semibold text-sm px-6 py-2.5 cursor-pointer"
              >
                Retry Loading Jobs
              </button>
            </div>
          ) : displayedJobs.length === 0 ? (
            <EmptyBox
              title={
                activeTab === 'visa'
                  ? 'No visa-sponsored jobs match these filters'
                  : activeTab === 'internships'
                  ? 'No internships match these filters'
                  : 'No matching jobs found'
              }
              subtitle="Try broadening your country, category, or search keywords."
              onReset={clearFilters}
            />
          ) : (
            <>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {displayedJobs.map((job) => (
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

              {/* Pagination bar */}
              {totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="h-10 px-4 rounded-full bg-white border border-[#EBE2E2] text-xs font-semibold text-[#242124] inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </button>
                  <span className="text-xs font-semibold text-[#5E575D] tabular-nums px-2">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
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

      {/* SCHOLARSHIPS (RETAINED) */}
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
                      {sch.lastVerifiedAt && (
                        <p className="text-[#8E868C]">Last verified: {sch.lastVerifiedAt}</p>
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
              subtitle="Refresh live feeds or adjust your country and industry filters."
              onReset={clearFilters}
            />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {allCompanies.map((co) => (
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
                      {co.isExternal && co.sourceName
                        ? ` · via ${co.sourceName}`
                        : co.verified
                        ? ' · Verified Employer'
                        : ''}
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
