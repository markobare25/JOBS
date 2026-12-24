import type { CompanyDirectoryRecord, JobRecord } from '../types';
import { cleanJobTitle, getDisplaySalary } from './jobFormatting';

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
  popular: JobRecord[];
  latestInternational: JobRecord[];
  visaSponsorship: JobRecord[];
  healthcare: JobRecord[];
  casual: JobRecord[];
  drivingLogistics: JobRecord[];
  warehouseFactory: JobRecord[];
  hospitality: JobRecord[];
  remote: JobRecord[];
  professional: JobRecord[];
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

const NURSING_CARE_RE =
  /\b(registered nurse|nurse practitioner|psychiatric nurse|staff nurse|nurse|nursing assistant|nursing|caregiver|care worker|care assistant|healthcare assistant|support worker|elderly care|home care|midwife)\b/i;

const CASUAL_POPULAR_RE =
  /\b(casual|general worker|general assistant|general store|cleaner|cleaning operative|cleaning|welfare cleaner|industrial cleaner|housekeeper|housekeeping|warehouse worker|warehouse operative|warehouse assistant|factory worker|packer|picker|farm worker|fruit picker|construction labourer|labourer|laborer|kitchen assistant|kitchen porter|hotel staff|dishwasher|porter)\b/i;

const DRIVING_POPULAR_RE =
  /\b(truck driver|heavy goods|hgv|delivery driver|taxi driver|bus driver|driver|forklift|courier)\b/i;

const HOSPITALITY_POPULAR_RE =
  /\b(waiter|waitress|head chef|relief chef|chef|cook|hotel receptionist|restaurant assistant|barista|bartender|steward)\b/i;

const SECURITY_TRADES_RE =
  /\b(security guard|security officer|electrician|plumber|welder|mechanic|carpenter|hvac|maintenance)\b/i;

const NICHE_LAB_EXCLUDE_RE =
  /\b(scientist|lc\/?ms|analytical|microbiolog|chromatograph|spectrometr|food quality inspector|team lead|phd|bioinformatic|regulatory affairs)\b/i;

const PROFESSIONAL_CATEGORIES = new Set([
  'Information Technology',
  'Software Development',
  'Artificial Intelligence',
  'Cybersecurity',
  'Finance and Accounting',
  'Engineering',
  'Education',
  'Administration',
  'Oil and Gas',
]);

const INTERNATIONAL_PRIORITY_COUNTRIES = new Set([
  'United Kingdom',
  'Canada',
  'Germany',
  'Australia',
  'Ireland',
  'United States',
  'United Arab Emirates',
  'Saudi Arabia',
  'Qatar',
  'New Zealand',
  'Netherlands',
  'Sweden',
]);

/**
 * Ranks jobs so the most commonly requested roles appear FIRST:
 * Nursing & Caregiving -> Casual, Cleaners, Warehouse & Kitchen -> Driving -> Hospitality -> Security & Skilled Trades.
 * Niche lab scientist / Eurofins team lead listings are placed lower so they do not crowd out top jobs.
 */
export function getPopularJobPriority(job: JobRecord): number {
  const title = job.title || '';
  const hay = `${title} ${job.category}`;
  let score = 0;

  if (NURSING_CARE_RE.test(title)) {
    score += 95;
  } else if (CASUAL_POPULAR_RE.test(title)) {
    score += 88;
  } else if (DRIVING_POPULAR_RE.test(title)) {
    score += 78;
  } else if (HOSPITALITY_POPULAR_RE.test(title)) {
    score += 74;
  } else if (SECURITY_TRADES_RE.test(title) && !/\b(cyber|infosec|product security|application security|software|cloud|ict)\b/i.test(title)) {
    score += 70;
  } else if (job.category === 'Nursing and Caregiving' || job.category === 'Domestic and Home Care') {
    score += 68;
  } else if (job.category === 'Cleaning and General Labour') {
    score += 66;
  } else if (job.category === 'Warehouse and Factory' || job.category === 'Driving') {
    score += 60;
  } else if (job.category === 'Hotels and Restaurants' || job.category === 'Hospitality and Tourism') {
    score += 56;
  } else if (job.category === 'Security' || job.category === 'Skilled Trades' || job.category === 'Construction') {
    score += 52;
  } else if (job.category === 'Healthcare and Medical') {
    score += 48;
  } else if (CASUAL_CATEGORIES.has(job.category)) {
    score += 42;
  } else if (job.category === 'Medical Laboratory') {
    score += 12;
  }

  // Push highly technical lab scientist / inspector listings down below nursing & casual jobs
  if (NICHE_LAB_EXCLUDE_RE.test(title) && !NURSING_CARE_RE.test(title)) {
    score -= 40;
  }

  if (job.visaSponsorship || job.sponsorshipStatus === 'confirmed') score += 8;
  else if (job.sponsorshipStatus === 'subject_to_eligibility') score += 4;

  if (INTERNATIONAL_PRIORITY_COUNTRIES.has(job.destinationCountry)) score += 4;
  if (job.verifiedEmployer) score += 4;
  if (job.featured) score += 4;
  if (job.isSample) score -= 20;

  return score;
}

/**
 * Interleaves high-priority job buckets so top listings immediately showcase a diverse mix
 * of nursing, caregiving, casual/cleaning, warehouse, driving, kitchen/hospitality, and security roles
 * instead of repeating the same role title back to back.
 */
function interleaveTopJobs(sorted: JobRecord[]): JobRecord[] {
  const seenTitleCount = new Map<string, number>();
  const primary: JobRecord[] = [];
  const overflow: JobRecord[] = [];

  for (const job of sorted) {
    const key = cleanJobTitle(job.title).toLowerCase();
    const count = seenTitleCount.get(key) || 0;
    if (count < 2) {
      seenTitleCount.set(key, count + 1);
      primary.push(job);
    } else {
      overflow.push(job);
    }
  }

  // Round-robin the top few distinct buckets so Nursing + Casual/Cleaning + Warehouse + Driving + Hospitality + Security lead
  const buckets: JobRecord[][] = [[], [], [], [], [], []];
  const rest: JobRecord[] = [];
  for (const job of primary) {
    const t = job.title || '';
    if (NURSING_CARE_RE.test(t) && buckets[0].length < 8) buckets[0].push(job);
    else if (/\b(cleaner|cleaning|housekeep|general worker|general assistant|general store|casual|labourer|laborer)\b/i.test(t) && buckets[1].length < 8) buckets[1].push(job);
    else if (/\b(warehouse|factory|packer|picker|production)\b/i.test(t) && !/\bengineer\b/i.test(t) && buckets[2].length < 8) buckets[2].push(job);
    else if (/\b(kitchen|chef|cook|waiter|waitress|hotel|barista|steward)\b/i.test(t) && buckets[3].length < 8) buckets[3].push(job);
    else if (DRIVING_POPULAR_RE.test(t) && buckets[4].length < 8) buckets[4].push(job);
    else if (/\b(security guard|security officer|electrician|plumber|welder|mechanic|carpenter)\b/i.test(t) && !/\b(cyber|infosec|product security|application security|software|cloud|ict)\b/i.test(t) && buckets[5].length < 8) buckets[5].push(job);
    else rest.push(job);
  }

  const head: JobRecord[] = [];
  const maxLen = Math.max(...buckets.map((b) => b.length));
  for (let i = 0; i < maxLen; i++) {
    for (const b of buckets) {
      if (i < b.length) head.push(b[i]);
    }
  }
  return [...head, ...rest, ...overflow];
}

function normalizeJobRecord(job: JobRecord): JobRecord {
  const cleanSal = getDisplaySalary(job.salaryLabel);
  return {
    ...job,
    title: cleanJobTitle(job.title),
    salaryLabel: cleanSal || '',
  };
}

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
      const jobs = Array.isArray(parsed.jobs) ? parsed.jobs.map(normalizeJobRecord) : [];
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

  const employerVerified = firestoreJobs
    .filter((j) => !j.isSample && j.approvalStatus !== 'closed' && j.approvalStatus !== 'rejected')
    .map(normalizeJobRecord);
  for (const job of employerVerified) {
    const sig = `${job.title.toLowerCase()}|${job.companyName.toLowerCase()}|${job.destinationCountry.toLowerCase()}`;
    byId.set(job.id, job);
    bySignature.set(sig, job);
  }
  for (const rawJob of seededJobs) {
    const job = normalizeJobRecord(rawJob);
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
  const prioritized = interleaveTopJobs(
    active.slice().sort((a, b) => {
      const diff = getPopularJobPriority(b) - getPopularJobPriority(a);
      if (diff !== 0) return diff;
      return String(b.publishedAt || '').localeCompare(String(a.publishedAt || ''));
    })
  );

  const pick = (list: JobRecord[], fn: (j: JobRecord) => boolean, limit = 4) => list.filter(fn).slice(0, limit);

  return {
    popular: prioritized.slice(0, 24),
    latestInternational: active
      .slice()
      .sort((a, b) => {
        const aIntl = INTERNATIONAL_PRIORITY_COUNTRIES.has(a.destinationCountry) ? 1 : 0;
        const bIntl = INTERNATIONAL_PRIORITY_COUNTRIES.has(b.destinationCountry) ? 1 : 0;
        if (bIntl !== aIntl) return bIntl - aIntl;
        const priorityDiff = getPopularJobPriority(b) - getPopularJobPriority(a);
        if (priorityDiff !== 0) return priorityDiff;
        return String(b.publishedAt || '').localeCompare(String(a.publishedAt || ''));
      })
      .slice(0, 4),
    visaSponsorship: pick(
      prioritized,
      (j) => j.visaSponsorship || j.sponsorshipStatus === 'confirmed' || j.sponsorshipStatus === 'subject_to_eligibility',
      4
    ),
    healthcare: pick(
      prioritized,
      (j) =>
        ['Healthcare and Medical', 'Nursing and Caregiving', 'Domestic and Home Care'].includes(j.category) ||
        NURSING_CARE_RE.test(j.title),
      4
    ),
    casual: pick(
      prioritized,
      (j) => CASUAL_CATEGORIES.has(j.category) || CASUAL_POPULAR_RE.test(j.title),
      4
    ),
    drivingLogistics: pick(
      prioritized,
      (j) =>
        j.category === 'Driving' ||
        j.category === 'Transport and Logistics' ||
        DRIVING_POPULAR_RE.test(j.title),
      4
    ),
    warehouseFactory: pick(
      prioritized,
      (j) =>
        j.category === 'Warehouse and Factory' ||
        j.category === 'Manufacturing' ||
        /\b(warehouse|factory|production|assembly|packer|picker|forklift|plant|operator)\b/i.test(j.title),
      4
    ),
    hospitality: pick(
      prioritized,
      (j) =>
        j.category === 'Hospitality and Tourism' ||
        j.category === 'Hotels and Restaurants' ||
        HOSPITALITY_POPULAR_RE.test(j.title),
      4
    ),
    remote: pick(
      prioritized,
      (j) => j.workMode === 'remote' || j.destinationCountry === 'Remote / Worldwide',
      4
    ),
    professional: pick(
      active.slice().sort((a, b) => String(b.publishedAt || '').localeCompare(String(a.publishedAt || ''))),
      (j) => PROFESSIONAL_CATEGORIES.has(j.category),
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
      const tokens = q.split(/\s+/).filter(Boolean);
      const hay = `${job.title} ${job.companyName} ${job.destinationCountry} ${job.location} ${job.city || ''} ${job.category} ${job.industry || ''} ${job.employmentType} ${job.sourceName || ''} ${job.shortDescription || ''} ${job.qualifications || ''} ${job.description || ''}`.toLowerCase();
      const aliasMap: Record<string, string> = {
        uk: 'united kingdom',
        usa: 'united states',
        us: 'united states',
        uae: 'united arab emirates',
      };
      const matchesAll = tokens.every((token) => {
        if (hay.includes(token)) return true;
        const alias = aliasMap[token];
        if (alias && hay.includes(alias)) return true;
        if (token.length > 4 && token.endsWith('s') && hay.includes(token.slice(0, -1))) return true;
        return false;
      });
      if (!matchesAll) return false;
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
        getPopularJobPriority(j) +
        (recCat && j.category.toLowerCase() === recCat ? 25 : 0) +
        (recCtry && j.destinationCountry.toLowerCase() === recCtry ? 15 : 0);
      const diff = score(b) - score(a);
      if (diff !== 0) return diff;
      return String(b.publishedAt || '').localeCompare(String(a.publishedAt || ''));
    });
  }
  return interleaveTopJobs(
    filtered.sort((a, b) => {
      if (a.isSample !== b.isSample) return a.isSample ? 1 : -1;
      const priorityDiff = getPopularJobPriority(b) - getPopularJobPriority(a);
      if (priorityDiff !== 0) return priorityDiff;
      return String(b.publishedAt || '').localeCompare(String(a.publishedAt || ''));
    })
  );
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
