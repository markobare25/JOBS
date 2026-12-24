import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  Bookmark,
  Briefcase,
  Building2,
  ExternalLink,
  Flag,
  GraduationCap,
  Loader2,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CompanyDirectoryRecord,
  CourseRecord,
  DiscoveryTab,
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
  INDUSTRIES,
  INTERNATIONAL_COUNTRIES,
  JOB_CATEGORIES,
  JobRecord,
  OFFICIAL_COURSE_PORTALS,
  OFFICIAL_SCHOLARSHIP_PORTALS,
  QUALIFICATION_LEVELS,
  ScholarshipRecord,
} from '../types';
import { ExternalSourceStatus, fetchExternalOpportunities } from '../lib/api';
import { isSafeHttpUrl } from '../lib/validation';
import { JobCard } from './JobCard';
import { ReportListingModal } from './ReportListingModal';

interface OpportunityHubProps {
  firestoreJobs: JobRecord[];
  firestoreCourses?: CourseRecord[];
  firestoreScholarships?: ScholarshipRecord[];
  firestoreCompanies?: CompanyDirectoryRecord[];
  initialTab?: DiscoveryTab;
  initialCategory?: string;
  initialCountry?: string;
  savedIds?: Set<string>;
  reporterId?: string;
  reporterEmail?: string;
  onSelectJob: (job: JobRecord) => void;
  onApplyJob?: (job: JobRecord) => void;
  onToggleSave?: (item: {
    opportunityId: string;
    opportunityType: 'job' | 'course' | 'scholarship' | 'internship' | 'company';
    title: string;
    organization: string;
    country: string;
    url?: string;
    sourceName?: string;
  }) => void;
}

const TABS: { key: DiscoveryTab; label: string; icon: React.ElementType }[] = [
  { key: 'jobs', label: 'Jobs', icon: Briefcase },
  { key: 'courses', label: 'Courses', icon: GraduationCap },
  { key: 'scholarships', label: 'Scholarships', icon: Award },
  { key: 'companies', label: 'Companies', icon: Building2 },
  { key: 'internships', label: 'Internships', icon: Sparkles },
];

function isExpiredDeadline(deadline: string | undefined): boolean {
  if (!deadline) return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return false;
  const today = new Date().toISOString().slice(0, 10);
  return deadline < today;
}

export function OpportunityHub({
  firestoreJobs,
  firestoreCourses = [],
  firestoreScholarships = [],
  firestoreCompanies = [],
  initialTab = 'jobs',
  initialCategory = 'All',
  initialCountry = 'All',
  savedIds = new Set(),
  reporterId,
  reporterEmail,
  onSelectJob,
  onApplyJob,
  onToggleSave,
}: OpportunityHubProps) {
  const [activeTab, setActiveTab] = useState<DiscoveryTab>(initialTab);
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(initialCountry !== 'All');
  const [country, setCountry] = useState(initialCountry);
  const [city, setCity] = useState('');
  const [industry, setIndustry] = useState('All');
  const [category, setCategory] = useState(initialCategory);
  const [qualification, setQualification] = useState('All');
  const [experience, setExperience] = useState('All');
  const [employmentType, setEmploymentType] = useState('All');
  const [workMode, setWorkMode] = useState('All');
  const [minSalary, setMinSalary] = useState('');
  const [deadlineFilter, setDeadlineFilter] = useState('');

  const [extJobs, setExtJobs] = useState<JobRecord[]>([]);
  const [extCompanies, setExtCompanies] = useState<CompanyDirectoryRecord[]>([]);
  const [sources, setSources] = useState<ExternalSourceStatus[]>([]);
  const [lastVerifiedAt, setLastVerifiedAt] = useState('');
  const [loadingFeeds, setLoadingFeeds] = useState(false);
  const [feedError, setFeedError] = useState('');

  const [reportTarget, setReportTarget] = useState<{
    id: string;
    title: string;
    sourceName?: string;
  } | null>(null);

  const loadLiveFeeds = useCallback(async () => {
    setLoadingFeeds(true);
    setFeedError('');
    try {
      const data = await fetchExternalOpportunities();
      setExtJobs(data.jobs || []);
      setExtCompanies(data.companies || []);
      setSources(data.sources || []);
      setLastVerifiedAt(data.lastVerifiedAt ? data.lastVerifiedAt.slice(0, 10) : '');
    } catch {
      setFeedError('Live external feeds are temporarily unavailable. Showing verified platform listings and official portals.');
    } finally {
      setLoadingFeeds(false);
    }
  }, []);

  useEffect(() => {
    void loadLiveFeeds();
  }, [loadLiveFeeds]);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Combine verified employer-posted Firestore jobs + genuine live external feed jobs (never show expired dates)
  const allJobs = useMemo(() => {
    const employerPosted = firestoreJobs.filter((j) => !j.isSample && !isExpiredDeadline(j.deadline));
    const samples = employerPosted.length === 0 && extJobs.length === 0 ? firestoreJobs : [];
    const activeExternal = extJobs.filter((j) => !isExpiredDeadline(j.deadline));
    return [...employerPosted, ...activeExternal, ...samples];
  }, [firestoreJobs, extJobs]);

  const filteredJobs = useMemo(() => {
    const q = query.trim().toLowerCase();
    const c = city.trim().toLowerCase();
    const minSal = Number(minSalary);
    return allJobs.filter((job) => {
      if (activeTab === 'internships') {
        const isIntern =
          ['Internship', 'Apprenticeship', 'Graduate Trainee'].includes(job.employmentType) ||
          /(intern|apprentice|graduate|trainee|entry)/i.test(job.title);
        if (!isIntern) return false;
      }
      if (country !== 'All' && job.destinationCountry !== country) return false;
      if (c && !(job.city || job.location).toLowerCase().includes(c)) return false;
      if (industry !== 'All' && (job.industry || '') !== industry) return false;
      if (category !== 'All' && job.category !== category) return false;
      if (qualification !== 'All' && !(job.qualifications || job.description).toLowerCase().includes(qualification.toLowerCase())) {
        return false;
      }
      if (experience !== 'All' && job.experienceLevel !== experience) return false;
      if (employmentType !== 'All' && job.employmentType !== employmentType) return false;
      if (workMode !== 'All' && (job.workMode || 'on-site') !== workMode) return false;
      if (minSalary && Number.isFinite(minSal) && (job.salaryMax ?? job.salaryMin ?? 0) < minSal) return false;
      if (deadlineFilter && /^\d{4}-\d{2}-\d{2}$/.test(job.deadline) && job.deadline > deadlineFilter) return false;
      if (!q) return true;
      return (
        job.title.toLowerCase().includes(q) ||
        job.companyName.toLowerCase().includes(q) ||
        job.destinationCountry.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q) ||
        job.category.toLowerCase().includes(q) ||
        (job.sourceName || '').toLowerCase().includes(q)
      );
    });
  }, [allJobs, activeTab, query, country, city, industry, category, qualification, experience, employmentType, workMode, minSalary, deadlineFilter]);

  const allCourses = useMemo(() => {
    const merged = [...firestoreCourses.filter((c) => c.active), ...OFFICIAL_COURSE_PORTALS];
    const q = query.trim().toLowerCase();
    return merged.filter((course) => {
      if (country !== 'All' && course.country !== country) return false;
      if (qualification !== 'All' && !course.qualificationLevel.toLowerCase().includes(qualification.split(' ')[0].toLowerCase())) return false;
      if (workMode === 'remote' && course.deliveryMode !== 'online') return false;
      if (workMode === 'on-site' && course.deliveryMode !== 'on-campus') return false;
      if (!q) return true;
      return (
        course.programme.toLowerCase().includes(q) ||
        course.institutionName.toLowerCase().includes(q) ||
        course.country.toLowerCase().includes(q) ||
        course.qualificationLevel.toLowerCase().includes(q)
      );
    });
  }, [firestoreCourses, query, country, qualification, workMode]);

  const allScholarships = useMemo(() => {
    const merged = [...firestoreScholarships.filter((s) => s.active), ...OFFICIAL_SCHOLARSHIP_PORTALS];
    const q = query.trim().toLowerCase();
    return merged.filter((sch) => {
      if (country !== 'All' && !sch.country.toLowerCase().includes(country.toLowerCase())) return false;
      if (qualification !== 'All' && !sch.qualificationLevel.toLowerCase().includes(qualification.split(' ')[0].toLowerCase())) return false;
      if (!q) return true;
      return (
        sch.title.toLowerCase().includes(q) ||
        sch.provider.toLowerCase().includes(q) ||
        sch.country.toLowerCase().includes(q) ||
        sch.coverage.toLowerCase().includes(q)
      );
    });
  }, [firestoreScholarships, query, country, qualification]);

  const allCompanies = useMemo(() => {
    const merged = [...firestoreCompanies, ...extCompanies];
    const q = query.trim().toLowerCase();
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
  }, [firestoreCompanies, extCompanies, query, country, industry]);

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
    (deadlineFilter ? 1 : 0);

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
    setDeadlineFilter('');
    setQuery('');
  };

  return (
    <div className="space-y-6">
      {/* Blush search hero */}
      <section className="bg-[#EBE2E2] rounded-[28px] p-6 sm:p-8 space-y-5">
        <div className="text-center max-w-2xl mx-auto space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#242124] leading-tight text-balance">
            International Opportunity Search
          </h2>
          <p className="text-sm text-[#5E575D]">
            Search live international jobs, official education programmes, scholarships, actively hiring companies, and internships.
          </p>
        </div>

        {/* 5 Navigation Tabs */}
        <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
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
        <div className="max-w-3xl mx-auto flex items-center gap-2 bg-white rounded-full pl-5 pr-2 py-2 shadow-sm">
          <Search className="w-5 h-5 text-[#777078] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              activeTab === 'courses'
                ? 'Search university, course, or country...'
                : activeTab === 'scholarships'
                ? 'Search scholarship, funding provider, or country...'
                : activeTab === 'companies'
                ? 'Search hiring company, industry, or country...'
                : 'Search job title, company, country, or keyword...'
            }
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

        {/* Expanded Filter Drawer */}
        {showFilters && (
          <div className="max-w-5xl mx-auto bg-white rounded-[22px] p-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 shadow-sm text-left">
            <FilterSelect label="Country" value={country} onChange={setCountry} options={['All', ...INTERNATIONAL_COUNTRIES]} />
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#777078]">City / Location</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g., London, Nairobi"
                className="w-full h-10 rounded-xl bg-[#F7F5F5] px-3 text-xs font-medium text-[#242124] outline-none"
              />
            </div>
            <FilterSelect label="Industry" value={industry} onChange={setIndustry} options={['All', ...INDUSTRIES]} />
            <FilterSelect label="Job Category" value={category} onChange={setCategory} options={['All', ...JOB_CATEGORIES]} />
            <FilterSelect label="Qualification / Education" value={qualification} onChange={setQualification} options={['All', ...QUALIFICATION_LEVELS]} />
            <FilterSelect label="Experience" value={experience} onChange={setExperience} options={['All', ...EXPERIENCE_LEVELS]} />
            <FilterSelect label="Employment Type" value={employmentType} onChange={setEmploymentType} options={['All', ...EMPLOYMENT_TYPES]} />
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#777078]">Work / Study Mode</label>
              <select
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value)}
                className="w-full h-10 rounded-xl bg-[#F7F5F5] px-3 text-xs font-medium text-[#242124] outline-none"
              >
                <option value="All">Any mode</option>
                <option value="remote">Remote / Online</option>
                <option value="on-site">On-site / On-campus</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#777078]">Min Salary (annual)</label>
              <input
                type="number"
                min={0}
                value={minSalary}
                onChange={(e) => setMinSalary(e.target.value)}
                placeholder="e.g., 30000"
                className="w-full h-10 rounded-xl bg-[#F7F5F5] px-3 text-xs font-medium text-[#242124] tabular-nums outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#777078]">Deadline before</label>
              <input
                type="date"
                value={deadlineFilter}
                onChange={(e) => setDeadlineFilter(e.target.value)}
                className="w-full h-10 rounded-xl bg-[#F7F5F5] px-3 text-xs font-medium text-[#242124] outline-none"
              />
            </div>
            {activeFiltersCount > 0 && (
              <div className="sm:col-span-2 lg:col-span-2 flex items-end justify-end">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="h-10 px-4 rounded-full bg-[#F1DCE8] text-[#A94F68] text-xs font-semibold cursor-pointer"
                >
                  Clear filters ({activeFiltersCount})
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Honest live feed status bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#777078] px-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {loadingFeeds ? (
            <span className="inline-flex items-center gap-1.5 text-[#A94F68] font-medium">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Checking live opportunity feeds...
            </span>
          ) : feedError ? (
            <span className="text-[#8D3E54]">{feedError}</span>
          ) : (
            <>
              <span className="font-semibold text-[#242124]">
                Live sources{lastVerifiedAt ? ` (checked ${lastVerifiedAt})` : ''}:
              </span>
              {sources.map((s) => (
                <span key={s.name} className={s.ok ? 'text-[#354624]' : 'text-[#8E868C]'}>
                  {s.name}: {s.ok ? s.count : 'off'}
                </span>
              ))}
            </>
          )}
        </div>
        <button
          type="button"
          onClick={() => void loadLiveFeeds()}
          disabled={loadingFeeds}
          className="inline-flex items-center gap-1 font-semibold text-[#A94F68] hover:text-[#8D3E54] cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loadingFeeds ? 'animate-spin' : ''}`} />
          Refresh feeds
        </button>
      </div>

      {/* JOBS & INTERNSHIPS */}
      {(activeTab === 'jobs' || activeTab === 'internships') && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#777078]">
              Showing <span className="font-bold text-[#242124] tabular-nums">{filteredJobs.length}</span>{' '}
              {activeTab === 'internships' ? 'internships, apprenticeships & graduate roles' : 'active opportunities'}
            </p>
          </div>
          {filteredJobs.length === 0 ? (
            <EmptyBox
              title={activeTab === 'internships' ? 'No internships match these filters' : 'No matching jobs found'}
              subtitle="Try broadening your country, category, or search keywords."
              onReset={clearFilters}
            />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredJobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onOpen={onSelectJob}
                  onApplyClick={onApplyJob}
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
                    setReportTarget({ id: j.id, title: j.title, sourceName: j.sourceName || 'Employer Posted' })
                  }
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* COURSES & EDUCATION */}
      {activeTab === 'courses' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#ECE3DF] p-4 text-xs text-[#4A4144] leading-relaxed">
            Direct links to verified government course finders and official university admissions portals. Tuition fees and deadlines vary by intake — always confirm directly on the official institution page.
          </div>
          {allCourses.length === 0 ? (
            <EmptyBox title="No programmes match your filters" subtitle="Reset filters to browse all official course directories." onReset={clearFilters} />
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {allCourses.map((course) => (
                <article
                  key={course.id}
                  className="bg-white rounded-[24px] border border-[#EBE2E2] p-5 flex flex-col justify-between gap-4 hover:shadow-md transition-all"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#A94F68]">
                        {course.sourceName} · {course.country}
                      </span>
                      {onToggleSave && (
                        <button
                          type="button"
                          onClick={() =>
                            onToggleSave({
                              opportunityId: course.id,
                              opportunityType: 'course',
                              title: course.programme,
                              organization: course.institutionName,
                              country: course.country,
                              url: course.officialUrl,
                              sourceName: course.sourceName,
                            })
                          }
                          className={`p-1.5 rounded-full cursor-pointer ${savedIds.has(course.id) ? 'text-[#A94F68]' : 'text-[#8E868C] hover:text-[#A94F68]'}`}
                          aria-label="Save course"
                        >
                          <Bookmark className="w-4 h-4" fill={savedIds.has(course.id) ? 'currentColor' : 'none'} />
                        </button>
                      )}
                    </div>
                    <h3 className="font-display text-base font-bold text-[#242124] leading-snug">{course.programme}</h3>
                    <p className="text-sm font-medium text-[#554F56]">{course.institutionName}</p>
                    <div className="text-xs text-[#777078] space-y-1 pt-1">
                      <p><strong>Level:</strong> {course.qualificationLevel}</p>
                      <p><strong>Duration:</strong> {course.duration}</p>
                      {course.tuitionFees && <p><strong>Fees:</strong> {course.tuitionFees}</p>}
                      {course.entryRequirements && <p><strong>Entry:</strong> {course.entryRequirements}</p>}
                      {course.deadline && <p><strong>Deadline:</strong> {course.deadline}</p>}
                    </div>
                  </div>
                  <div className="pt-3 border-t border-[#F0EAE9] flex items-center justify-between gap-2">
                    {isSafeHttpUrl(course.officialUrl) && (
                      <a
                        href={course.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 h-10 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5"
                      >
                        Official Portal <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setReportTarget({ id: course.id, title: course.programme, sourceName: course.sourceName })}
                      className="w-9 h-9 rounded-full hover:bg-[#FDF2F4] text-[#8E868C] hover:text-[#A94F68] flex items-center justify-center cursor-pointer"
                      aria-label="Report course listing"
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

      {/* SCHOLARSHIPS */}
      {activeTab === 'scholarships' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#E9EED8] p-4 text-xs text-[#354624] leading-relaxed">
            Official government, foundation, and academic scholarship databases. Always apply directly through the official scholarship portal — Terralink Careers never charges scholarship fees.
          </div>
          {allScholarships.length === 0 ? (
            <EmptyBox title="No scholarships match your filters" subtitle="Reset filters to browse all official scholarship databases." onReset={clearFilters} />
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
                          className={`p-1.5 rounded-full cursor-pointer ${savedIds.has(sch.id) ? 'text-[#A94F68]' : 'text-[#8E868C] hover:text-[#A94F68]'}`}
                          aria-label="Save scholarship"
                        >
                          <Bookmark className="w-4 h-4" fill={savedIds.has(sch.id) ? 'currentColor' : 'none'} />
                        </button>
                      )}
                    </div>
                    <h3 className="font-display text-base font-bold text-[#242124] leading-snug">{sch.title}</h3>
                    <p className="text-sm font-medium text-[#554F56]">{sch.provider}</p>
                    <div className="text-xs text-[#777078] space-y-1 pt-1">
                      <p><strong>Level:</strong> {sch.qualificationLevel}</p>
                      <p><strong>Coverage:</strong> {sch.coverage}</p>
                      {sch.eligibility && <p><strong>Eligibility:</strong> {sch.eligibility}</p>}
                      {sch.deadline && <p><strong>Deadline:</strong> {sch.deadline}</p>}
                      {sch.lastVerifiedAt && <p className="text-[#8E868C]">Last verified: {sch.lastVerifiedAt}</p>}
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
                      onClick={() => setReportTarget({ id: sch.id, title: sch.title, sourceName: sch.sourceName })}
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
            <EmptyBox title="No companies found" subtitle="Refresh live feeds or adjust your country and industry filters." onReset={clearFilters} />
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
                          <img src={co.logoUrl} alt={co.name} className="w-full h-full object-contain p-1.5" referrerPolicy="no-referrer" />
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
                      {co.isExternal && co.sourceName ? ` · via ${co.sourceName}` : co.verified ? ' · Verified Employer' : ''}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#F0EAE9] flex items-center justify-between gap-2">
                    {(co.careersUrl || co.website) && isSafeHttpUrl(co.careersUrl || co.website || '') && (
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
            {opt === 'All' ? `All` : opt}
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
