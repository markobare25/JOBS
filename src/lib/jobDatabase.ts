import type { CompanyDirectoryRecord, JobRecord } from '../types';

export interface StaticJobDatasetStats {
  totalJobs: number;
  totalCountries: number;
  totalCompanies: number;
  totalVisaSponsored: number;
  totalCasualJobs: number;
  totalProfessionalJobs: number;
  totalRemoteJobs: number;
  connectedSources: number;
}

export interface StaticJobDataset {
  generatedAt: string;
  stats: StaticJobDatasetStats;
  companies: CompanyDirectoryRecord[];
  jobs: JobRecord[];
}

export interface JobDatabaseSections {
  visaSponsorship: JobRecord[];
  latest: JobRecord[];
  casual: JobRecord[];
  healthcare: JobRecord[];
  construction: JobRecord[];
  hospitality: JobRecord[];
  warehouseFactory: JobRecord[];
  drivingLogistics: JobRecord[];
  technology: JobRecord[];
  remote: JobRecord[];
  entryLevel: JobRecord[];
  internships: JobRecord[];
}

export interface JobFilterParams {
  q?: string;
  country?: string;
  city?: string;
  category?: string;
  industry?: string;
  employmentType?: string;
  experience?: string;
  qualification?: string;
  workMode?: string;
  minSalary?: string;
  visaFilter?: 'all' | 'any_sponsored' | 'confirmed' | 'subject_to_eligibility' | 'unconfirmed';
  internshipsOnly?: boolean;
  sort?: 'newest' | 'salary_high' | 'salary_low' | 'recommended';
  recommendedCategory?: string;
  recommendedCountry?: string;
}

export const JOBS_PER_PAGE = 20;

const CASUAL_CATEGORIES = new Set([
  'Cleaning and General Labour',
  'Hospitality and Tourism',
  'Hotels and Restaurants',
  'Warehouse and Factory',
  'Driving',
  'Security',
  'Agriculture',
  'Skilled Trades',
  'Construction',
  'Domestic and Home Care',
]);

let cachedSeedPromise: Promise<StaticJobDataset> | null = null;

/**
 * Loads the pre-populated job database bundled at /data/jobs-seed.json.
 * Never depends on third-party APIs or backend Express servers.
 */
export function loadPrepopulatedJobs(): Promise<StaticJobDataset> {
  if (cachedSeedPromise) return cachedSeedPromise;
  cachedSeedPromise = (async () => {
    try {
      const res = await fetch('/data/jobs-seed.json', { cache: 'force-cache' });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const contentType = res.headers.get('content-type') || '';
      const text = await res.text();
      if (contentType.includes('text/html') || text.trim().startsWith('<')) {
        throw new Error('Dataset returned HTML instead of JSON.');
      }
      const parsed = JSON.parse(text) as Partial<StaticJobDataset>;
      const jobs = Array.isArray(parsed.jobs) ? parsed.jobs : [];
      const companies = Array.isArray(parsed.companies) ? parsed.companies : [];
      return {
        generatedAt: parsed.generatedAt || new Date().toISOString(),
        stats: parsed.stats || computeDatabaseStats(jobs, companies.length),
        companies,
        jobs,
      };
    } catch (err) {
      console.warn('Could not load static job seed:', err);
      cachedSeedPromise = null;
      return {
        generatedAt: '',
        stats: computeDatabaseStats([], 0),
        companies: [],
        jobs: [],
      };
    }
  })();
  return cachedSeedPromise;
}

/**
 * Merge Firestore verified employer jobs + pre-populated jobs without duplicates.
 * Employer-posted non-sample Firestore records always take priority.
 */
export function mergeJobDatabases(firestoreJobs: JobRecord[], seededJobs: JobRecord[]): JobRecord[] {
  const byId = new Map<string, JobRecord>();
  const bySignature = new Map<string, JobRecord>();

  const employerVerified = firestoreJobs.filter((j) => !j.isSample && j.approvalStatus !== 'closed' && j.approvalStatus !== 'rejected');
  for (const job of employerVerified) {
    const sig = `${job.title.toLowerCase()}|${job.companyName.toLowerCase()}|${job.destinationCountry.toLowerCase()}`;
    byId.set(job.id, job);
    bySignature.set(sig, job);
  }
  for (const job of seededJobs) {
    if (byId.has(job.id)) continue;
    const sig = `${job.title.toLowerCase()}|${job.companyName.toLowerCase()}|${job.destinationCountry.toLowerCase()}`;
    if (bySignature.has(sig)) continue;
    byId.set(job.id, job);
    bySignature.set(sig, job);
  }
  return Array.from(byId.values());
}

export function isExpiredJob(deadline: string | undefined): boolean {
  if (!deadline || !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return false;
  return deadline < new Date().toISOString().slice(0, 10);
}

export function computeDatabaseStats(jobs: JobRecord[], companiesFallback = 0): StaticJobDatasetStats {
  const countries = new Set<string>();
  const companies = new Set<string>();
  const sources = new Set<string>();
  let totalVisaSponsored = 0;
  let totalCasualJobs = 0;
  let totalProfessionalJobs = 0;
  let totalRemoteJobs = 0;

  for (const j of jobs) {
    if (j.destinationCountry) countries.add(j.destinationCountry);
    if (j.companyName) companies.add(j.companyName.toLowerCase());
    if (j.sourceName) sources.add(j.sourceName);
    if (j.visaSponsorship || j.sponsorshipStatus === 'confirmed' || j.sponsorshipStatus === 'subject_to_eligibility') {
      totalVisaSponsored++;
    }
    if (j.workMode === 'remote') totalRemoteJobs++;
    if (CASUAL_CATEGORIES.has(j.category)) totalCasualJobs++;
    else totalProfessionalJobs++;
  }

  return {
    totalJobs: jobs.length,
    totalCountries: countries.size,
    totalCompanies: companies.size || companiesFallback,
    totalVisaSponsored,
    totalCasualJobs,
    totalProfessionalJobs,
    totalRemoteJobs,
    connectedSources: sources.size,
  };
}

export function buildHomepageSections(jobs: JobRecord[]): JobDatabaseSections {
  const active = jobs.filter((j) => !isExpiredJob(j.deadline));
  const pick = (fn: (j: JobRecord) => boolean, limit = 4) => active.filter(fn).slice(0, limit);

  return {
    visaSponsorship: pick(
      (j) => j.visaSponsorship || j.sponsorshipStatus === 'confirmed' || j.sponsorshipStatus === 'subject_to_eligibility',
      8
    ),
    latest: active
      .slice()
      .sort((a, b) => String(b.publishedAt || '').localeCompare(String(a.publishedAt || '')))
      .slice(0, 4),
    casual: pick(
      (j) =>
        CASUAL_CATEGORIES.has(j.category) ||
        /\b(cleaner|housekeep|cashier|waiter|waitress|kitchen|dishwasher|driver|courier|picker|packer|warehouse|security guard|labour|labor)\b/i.test(
          j.title
        ),
      4
    ),
    healthcare: pick(
      (j) =>
        ['Healthcare and Medical', 'Nursing and Caregiving', 'Medical Laboratory', 'Domestic and Home Care'].includes(
          j.category
        ) || /\b(nurse|caregiver|medical|lab|clinic|pharmac|hospital|doctor|health)\b/i.test(j.title),
      4
    ),
    construction: pick(
      (j) =>
        j.category === 'Construction' ||
        j.category === 'Skilled Trades' ||
        /\b(construction|civil|electrician|plumber|welder|mechanic|carpenter|site|mason|hvac)\b/i.test(j.title),
      4
    ),
    hospitality: pick(
      (j) =>
        j.category === 'Hospitality and Tourism' ||
        j.category === 'Hotels and Restaurants' ||
        /\b(hotel|hospitality|restaurant|chef|cook|kitchen|barista|waiter|guest|receptionist|housekeep)\b/i.test(j.title),
      4
    ),
    warehouseFactory: pick(
      (j) =>
        j.category === 'Warehouse and Factory' ||
        j.category === 'Manufacturing' ||
        /\b(warehouse|factory|production|assembly|packer|picker|forklift|plant|operator)\b/i.test(j.title),
      4
    ),
    drivingLogistics: pick(
      (j) =>
        j.category === 'Driving' ||
        j.category === 'Transport and Logistics' ||
        /\b(driver|driving|courier|delivery|rider|logistics|freight|supply chain|fleet|shipping)\b/i.test(j.title),
      4
    ),
    technology: pick(
      (j) =>
        ['Information Technology', 'Software Development', 'Artificial Intelligence', 'Cybersecurity'].includes(
          j.category
        ),
      4
    ),
    remote: pick((j) => j.workMode === 'remote' || j.destinationCountry === 'Remote / Worldwide', 4),
    entryLevel: pick(
      (j) =>
        j.experienceLevel === 'Entry Level (0–1 yr)' ||
        j.experienceLevel === 'No Experience / Entry' ||
        /\b(entry|junior|jr\.?|associate|no experience|assistant|graduate)\b/i.test(j.title),
      4
    ),
    internships: pick(
      (j) =>
        ['Internship', 'Apprenticeship', 'Graduate Trainee'].includes(j.employmentType) ||
        /\b(intern|internship|apprentice|apprenticeship|trainee|working student|graduate)\b/i.test(j.title),
      4
    ),
  };
}

export function filterAndSortJobs(jobs: JobRecord[], params: JobFilterParams): JobRecord[] {
  const q = (params.q || '').trim().toLowerCase();
  const city = (params.city || '').trim().toLowerCase();
  const minSal = Number(params.minSalary || 0);
  const qual = (params.qualification || '').trim().toLowerCase();

  const filtered = jobs.filter((job) => {
    if (isExpiredJob(job.deadline)) return false;

    if (params.internshipsOnly) {
      const isIntern =
        ['Internship', 'Apprenticeship', 'Graduate Trainee'].includes(job.employmentType) ||
        /\b(intern|internship|apprentice|apprenticeship|trainee|working student|graduate)\b/i.test(job.title);
      if (!isIntern) return false;
    }

    if (params.visaFilter === 'any_sponsored') {
      if (!job.visaSponsorship && job.sponsorshipStatus !== 'confirmed' && job.sponsorshipStatus !== 'subject_to_eligibility') {
        return false;
      }
    } else if (params.visaFilter === 'confirmed') {
      if (job.sponsorshipStatus !== 'confirmed' && !job.visaSponsorship) return false;
    } else if (params.visaFilter === 'subject_to_eligibility') {
      if (job.sponsorshipStatus !== 'subject_to_eligibility') return false;
    } else if (params.visaFilter === 'unconfirmed') {
      if (job.visaSponsorship || job.sponsorshipStatus === 'confirmed') return false;
    }

    if (params.country && params.country !== 'All' && job.destinationCountry !== params.country) {
      return false;
    }
    if (city && !(job.city || job.location).toLowerCase().includes(city)) {
      return false;
    }
    if (params.category && params.category !== 'All' && job.category !== params.category) {
      return false;
    }
    if (params.industry && params.industry !== 'All' && (job.industry || '') !== params.industry) {
      return false;
    }
    if (params.employmentType && params.employmentType !== 'All' && job.employmentType !== params.employmentType) {
      return false;
    }
    if (params.experience && params.experience !== 'All' && job.experienceLevel !== params.experience) {
      return false;
    }
    if (params.workMode && params.workMode !== 'All' && (job.workMode || 'on-site') !== params.workMode) {
      return false;
    }
    if (qual && qual !== 'all') {
      const hay = `${job.qualifications || ''} ${job.description}`.toLowerCase();
      if (!hay.includes(qual.split(' ')[0])) return false;
    }
    if (params.minSalary && Number.isFinite(minSal) && minSal > 0) {
      const val = job.salaryMax ?? job.salaryMin ?? 0;
      if (val < minSal) return false;
    }
    if (q) {
      const hay = `${job.title} ${job.companyName} ${job.destinationCountry} ${job.location} ${job.city || ''} ${job.category} ${job.industry || ''} ${job.employmentType} ${job.sourceName || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sortMode = params.sort || 'newest';
  if (sortMode === 'salary_high') {
    return filtered.sort((a, b) => (b.salaryMax ?? b.salaryMin ?? -1) - (a.salaryMax ?? a.salaryMin ?? -1));
  }
  if (sortMode === 'salary_low') {
    return filtered.sort((a, b) => {
      const av = a.salaryMin ?? a.salaryMax ?? Number.MAX_SAFE_INTEGER;
      const bv = b.salaryMin ?? b.salaryMax ?? Number.MAX_SAFE_INTEGER;
      return av - bv;
    });
  }
  if (sortMode === 'recommended') {
    const recCat = (params.recommendedCategory || '').toLowerCase();
    const recCtry = (params.recommendedCountry || '').toLowerCase();
    return filtered.sort((a, b) => {
      const score = (j: JobRecord) =>
        (recCat && j.category.toLowerCase() === recCat ? 4 : 0) +
        (recCtry && j.destinationCountry.toLowerCase() === recCtry ? 3 : 0) +
        (j.visaSponsorship ? 2 : 0) +
        (j.verifiedEmployer ? 1 : 0);
      return score(b) - score(a);
    });
  }
  return filtered.sort((a, b) => {
    if (a.isSample !== b.isSample) return a.isSample ? 1 : -1;
    return String(b.publishedAt || '').localeCompare(String(a.publishedAt || ''));
  });
}

export function getSponsorshipLabel(job: JobRecord): {
  label: string;
  tone: 'confirmed' | 'eligible' | 'unconfirmed';
} {
  if (job.sponsorshipStatus === 'subject_to_eligibility') {
    return { label: 'Sponsorship available subject to eligibility', tone: 'eligible' };
  }
  if (job.sponsorshipStatus === 'confirmed' || job.visaSponsorship) {
    return { label: 'Confirmed sponsorship', tone: 'confirmed' };
  }
  return { label: 'Sponsorship not confirmed', tone: 'unconfirmed' };
}

/**
 * Local external-application tracker (scoped per signed-in user ID) so users can always
 * track external applications even when external jobs are not stored as employer docs in Firestore.
 */
export interface TrackedExternalApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  destinationCountry: string;
  sourceName?: string;
  sourceUrl?: string;
  status: 'submitted';
  appliedAt: string;
  isExternal: true;
}

const extAppKey = (uid: string) => `terralink_ext_apps_${uid}`;

export function loadExternalApplications(uid: string | undefined): TrackedExternalApplication[] {
  if (!uid) return [];
  try {
    const raw = window.localStorage.getItem(extAppKey(uid));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveExternalApplication(uid: string, job: JobRecord): TrackedExternalApplication[] {
  const existing = loadExternalApplications(uid);
  if (existing.some((a) => a.jobId === job.id)) return existing;
  const record: TrackedExternalApplication = {
    id: `extapp_${job.id}`,
    jobId: job.id,
    jobTitle: job.title,
    companyName: job.companyName,
    destinationCountry: job.destinationCountry,
    sourceName: job.sourceName,
    sourceUrl: job.sourceUrl,
    status: 'submitted',
    appliedAt: new Date().toISOString().slice(0, 10),
    isExternal: true,
  };
  const next = [record, ...existing].slice(0, 200);
  try {
    window.localStorage.setItem(extAppKey(uid), JSON.stringify(next));
  } catch {
    // Non-fatal storage limit
  }
  return next;
}
