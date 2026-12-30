import {
  SponsorshipTone,
  type AssignedFeaturedJob,
  type BriefJobDetails,
  type JobDatabaseSections,
  type JobFilterState,
  type JobRecord,
  type SeedDatasetStats,
  type SponsorshipBadge,
} from '../types/models';

const UNDISCLOSED_SALARY_RE = /^\s*$|competitive|not\s*disclosed|negotiable|see\s+official\s+listing|\btbd\b|\bn\/a\b|unspecified/i;
const NOISE_PARENS_RE =
  /\s*\((?:m\/f\/[dx]|f\/m\/[dx]|m\/w\/d|w\/m\/d|all\s+genders|gn|remote|hybrid|full[\s-]?time|part[\s-]?time|contract|permanent|temporary|casual|shift|days?|nights?|pmhnp|rn|lpn|german\s+speaking|french\s+speaking|spanish\s+speaking|english\s+speaking|dutch\s+speaking|italian\s+speaking|bilingual|usa|uk|eu|emea|apac|latam|remote\s*-\s*[^)]+)\)/gi;
const NOISE_BRACKETS_RE = /\s*\[[^\]]{1,40}\]/g;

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
  'Luxembourg',
  'Sweden',
]);

const NURSING_CARE_RE =
  /\b(registered nurse|nurse practitioner|psychiatric nurse|staff nurse|nurse|nursing assistant|nursing|caregiver|care worker|care assistant|healthcare assistant|support worker|elderly care|home care|midwife)\b/i;
const CASUAL_POPULAR_RE =
  /\b(casual|general worker|general assistant|general store|cleaner|cleaning operative|cleaning|welfare cleaner|industrial cleaner|housekeeper|housekeeping|warehouse worker|warehouse operative|warehouse assistant|factory worker|packer|picker|farm worker|fruit picker|construction labourer|labourer|laborer|kitchen assistant|kitchen porter|hotel staff|dishwasher|porter)\b/i;
const DRIVING_POPULAR_RE = /\b(truck driver|heavy goods|hgv|delivery driver|taxi driver|bus driver|driver|forklift|courier)\b/i;
const HOSPITALITY_POPULAR_RE =
  /\b(waiter|waitress|head chef|relief chef|chef|cook|hotel receptionist|restaurant assistant|barista|bartender|steward)\b/i;
const SECURITY_TRADES_RE = /\b(security guard|security officer|electrician|plumber|welder|mechanic|carpenter|hvac|maintenance)\b/i;
const NICHE_LAB_EXCLUDE_RE =
  /\b(scientist|lc\/?ms|analytical|microbiolog|chromatograph|spectrometr|food quality inspector|team lead|phd|bioinformatic|regulatory affairs)\b/i;
const CYBER_EXCLUDE_RE = /\b(cyber|infosec|product security|application security|software|cloud|ict)\b/i;

const FEATURED_REGISTRY = [
  {
    id: 'feat-nurse',
    imageUrl: '/images/featured_nurse.jpg',
    alt: 'Registered nurse in a modern hospital',
    matcher: /\b(nurse|nursing|rn|medical|clinical|doctor|hospital|lab technologist|pharmac)\b/i,
  },
  {
    id: 'feat-caregiver',
    imageUrl: '/images/featured_caregiver.jpg',
    alt: 'Caregiver assisting an elderly resident',
    matcher: /\b(caregiver|care worker|elderly|home care|support worker|healthcare assistant|assisted living)\b/i,
  },
  {
    id: 'feat-driver',
    imageUrl: '/images/featured_driver.jpg',
    alt: 'Professional commercial delivery driver',
    matcher: /\b(driver|hgv|truck|delivery|courier|bus driver|taxi|transport|fleet|forklift)\b/i,
  },
  {
    id: 'feat-cleaner',
    imageUrl: '/images/featured_cleaner.jpg',
    alt: 'Commercial cleaner in a modern office building',
    matcher: /\b(cleaner|cleaning|housekeep|janitor|custodian|sanitation|domestic|laundry)\b/i,
  },
  {
    id: 'feat-warehouse',
    imageUrl: '/images/featured_warehouse.jpg',
    alt: 'Warehouse worker scanning inventory',
    matcher: /\b(warehouse|packer|picker|factory|production|assembly|logistics|general worker|labour|labor|farm|fruit)\b/i,
  },
  {
    id: 'feat-chef',
    imageUrl: '/images/featured_chef.jpg',
    alt: 'Professional chef preparing dishes in a restaurant kitchen',
    matcher: /\b(chef|cook|kitchen|waiter|waitress|restaurant|hospitality|barista|dishwasher|hotel|receptionist)\b/i,
  },
  {
    id: 'feat-electrician',
    imageUrl: '/images/featured_electrician.jpg',
    alt: 'Licensed electrician inspecting a control panel',
    matcher: /\b(electrician|plumber|welder|mechanic|construction|technician|maintenance|carpenter|hvac|trades)\b/i,
  },
  {
    id: 'feat-security',
    imageUrl: '/images/featured_security.jpg',
    alt: 'Security officer on duty in a modern building lobby',
    matcher: /\b(security|guard|officer|patrol|customer service|sales assistant|reception)\b/i,
  },
];

export function getDisplaySalary(salaryLabel?: string | null): string | null {
  if (!salaryLabel || !salaryLabel.trim()) return null;
  const cleaned = salaryLabel.trim();
  return UNDISCLOSED_SALARY_RE.test(cleaned) ? null : cleaned;
}

export function cleanJobTitle(rawTitle?: string | null): string {
  if (!rawTitle || !rawTitle.trim()) return 'Open Position';
  let title = rawTitle.replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim();
  title = title.replace(/\s*\(\d{1,3}\)\s*$/, '').trim();

  if (title.includes('|')) {
    const parts = title
      .split('|')
      .map((p) => p.trim())
      .filter(Boolean);
    const meaningful = parts.filter(
      (p) =>
        !/^(full[\s-]?time|part[\s-]?time|casual|contract|permanent|remote|hybrid|telehealth|dido|fifo|on[\s-]?site|illinois|california|texas|florida|new york|wyoming|guam|puerto rico|american samoa|district of columbia)/i.test(
          p
        ) && !/^[A-Za-z\s]+,\s*[A-Z]{2,3}$/.test(p)
    );
    if (meaningful.length > 0) {
      const roleLike = meaningful.find((p) =>
        /\b(nurse|caregiver|care worker|cleaner|driver|worker|assistant|officer|guard|chef|cook|waiter|waitress|electrician|plumber|welder|mechanic|engineer|scientist|analyst|manager|lead|developer|technician|operator|helper|packer|picker|housekeeper|receptionist|specialist|coordinator|intern|trainee|accountant|teacher)\b/i.test(
          p
        )
      );
      title = (roleLike || meaningful[0]).trim();
    }
  }

  title = title
    .replace(/^(?:full[\s-]?time|part[\s-]?time|casual|remote|hybrid|urgent|hiring now|internship)\s*[-:]\s*/i, '')
    .trim();

  if (/psychiatric\s+mental\s+health\s+nurse\s+practitioner/i.test(title)) return 'Psychiatric Nurse Practitioner';
  if (/registered\s+nurse\s+(?:preleveur|polyvalent|or\s+technician\s+laboratory)/i.test(title)) return 'Registered Nurse';
  if (/^nurse\s+practitioner\s*\/\s*physician\s+assistant/i.test(title)) return 'Nurse Practitioner';
  if (/^inspecteur\s+(?:gms\s+)?food\s+store\s+quality/i.test(title)) return 'Food Quality Inspector';
  if (/^scientist\s+i+\s*-\s*lc\/?ms/i.test(title)) return 'Laboratory Scientist';
  if (/^chef\s+team\s+production/i.test(title)) return 'Production Team Lead';
  if (/^general\s+assistant\s*\/\s*store\s+person/i.test(title)) return 'General Store Assistant';

  title = title.replace(NOISE_BRACKETS_RE, '').replace(NOISE_PARENS_RE, '').trim();
  title = title
    .replace(/\s+(?:en\s+)?a\s+[A-Z][a-zA-Z\s-]+$/, '')
    .replace(/\s+-\s+(?:remote|hybrid|full[\s-]?time|part[\s-]?time|casual|fixed\s+term[^,]*|temporary|permanent|contract|all\s+levels|telehealth.*)$/i, '')
    .trim();

  if (title.includes(' - ') && title.length > 34) {
    const first = title.split(' - ')[0].trim();
    if (first.length >= 6) title = first;
  }
  if (title.includes(',') && title.length > 38) {
    const first = title.split(',')[0].trim();
    if (first.length >= 8) title = first;
  }
  title = title.replace(/\s*[-/:,|]+\s*$/, '').replace(/\s{2,}/g, ' ').trim();

  const words = title.split(' ');
  if (words.length > 6) title = words.slice(0, 6).join(' ');
  if (title.length > 48) {
    const cut = title.slice(0, 48);
    const lastSpace = cut.lastIndexOf(' ');
    title = (lastSpace > 20 ? cut.slice(0, lastSpace) : cut).trim();
  }
  const openCount = (title.match(/\(/g) || []).length;
  const closeCount = (title.match(/\)/g) || []).length;
  if (openCount > closeCount) {
    title = title.replace(/\s*\([^)]*$/, '').trim();
  }
  const stripTrailing = /\s+(?:&|and|or|of|in|at|for|with|to|by|the|a|an|on)\s*$|\s*[-/:,|&;.]+\s*$/i;
  title = title.replace(stripTrailing, '').replace(stripTrailing, '').trim();
  return title || 'Open Position';
}

export function normalizeJobRecord(job: JobRecord): JobRecord {
  return {
    ...job,
    title: cleanJobTitle(job.title),
    workMode: 'on-site',
    salaryLabel: getDisplaySalary(job.salaryLabel) || '',
    vacancies: job.vacancies || 1,
    currency: job.currency || 'USD',
    employmentType: job.employmentType || 'Full-time',
    approvalStatus: job.approvalStatus || 'approved',
  };
}

export function getSponsorshipBadge(job: JobRecord): SponsorshipBadge {
  if (job.sponsorshipStatus === 'subject_to_eligibility') {
    return { label: 'Sponsorship subject to eligibility', tone: SponsorshipTone.ELIGIBLE };
  }
  if (job.sponsorshipStatus === 'confirmed' || job.visaSponsorship) {
    return { label: 'Confirmed sponsorship', tone: SponsorshipTone.CONFIRMED };
  }
  return { label: 'Sponsorship not confirmed', tone: SponsorshipTone.UNCONFIRMED };
}

export function getPopularJobPriority(job: JobRecord): number {
  const title = job.title;
  let score = 0;
  if (NURSING_CARE_RE.test(title)) score = 95;
  else if (CASUAL_POPULAR_RE.test(title)) score = 88;
  else if (DRIVING_POPULAR_RE.test(title)) score = 78;
  else if (HOSPITALITY_POPULAR_RE.test(title)) score = 74;
  else if (SECURITY_TRADES_RE.test(title) && !CYBER_EXCLUDE_RE.test(title)) score = 70;
  else if (job.category === 'Nursing and Caregiving' || job.category === 'Domestic and Home Care') score = 68;
  else if (job.category === 'Cleaning and General Labour') score = 66;
  else if (job.category === 'Warehouse and Factory' || job.category === 'Driving') score = 60;
  else if (job.category === 'Hotels and Restaurants' || job.category === 'Hospitality and Tourism') score = 56;
  else if (job.category === 'Security' || job.category === 'Skilled Trades' || job.category === 'Construction') score = 52;
  else if (job.category === 'Healthcare and Medical') score = 48;
  else if (CASUAL_CATEGORIES.has(job.category)) score = 42;
  else if (job.category === 'Medical Laboratory') score = 12;

  if (NICHE_LAB_EXCLUDE_RE.test(title) && !NURSING_CARE_RE.test(title)) score -= 40;
  if (job.visaSponsorship || job.sponsorshipStatus === 'confirmed') score += 8;
  else if (job.sponsorshipStatus === 'subject_to_eligibility') score += 4;
  if (INTERNATIONAL_PRIORITY_COUNTRIES.has(job.destinationCountry)) score += 4;
  if (job.verifiedEmployer) score += 4;
  if (job.featured) score += 4;
  if (job.isSample) score -= 20;
  return score;
}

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

  const buckets: JobRecord[][] = [[], [], [], [], [], []];
  const rest: JobRecord[] = [];
  const warehouseRe = /\b(warehouse|factory|packer|picker|production)\b/i;
  const engineerRe = /\bengineer\b/i;
  const cleanerRe = /\b(cleaner|cleaning|housekeep|general worker|general assistant|general store|casual|labourer|laborer)\b/i;
  const kitchenRe = /\b(kitchen|chef|cook|waiter|waitress|hotel|barista|steward)\b/i;
  const secTradesRe = /\b(security guard|security officer|electrician|plumber|welder|mechanic|carpenter)\b/i;

  for (const job of primary) {
    const t = job.title;
    if (NURSING_CARE_RE.test(t) && buckets[0].length < 8) buckets[0].push(job);
    else if (cleanerRe.test(t) && buckets[1].length < 8) buckets[1].push(job);
    else if (warehouseRe.test(t) && !engineerRe.test(t) && buckets[2].length < 8) buckets[2].push(job);
    else if (kitchenRe.test(t) && buckets[3].length < 8) buckets[3].push(job);
    else if (DRIVING_POPULAR_RE.test(t) && buckets[4].length < 8) buckets[4].push(job);
    else if (secTradesRe.test(t) && !CYBER_EXCLUDE_RE.test(t) && buckets[5].length < 8) buckets[5].push(job);
    else rest.push(job);
  }

  const head: JobRecord[] = [];
  const maxLen = Math.max(...buckets.map((b) => b.length), 0);
  for (let i = 0; i < maxLen; i += 1) {
    for (const b of buckets) {
      if (i < b.length) head.push(b[i]);
    }
  }
  return [...head, ...rest, ...overflow];
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function isExpiredJob(deadline?: string | null): boolean {
  if (!deadline || !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return false;
  return deadline < todayIso();
}

export function mergeJobDatabases(firestoreJobs: JobRecord[], seededJobs: JobRecord[]): JobRecord[] {
  const byId = new Map<string, JobRecord>();
  const bySig = new Set<string>();

  for (const raw of firestoreJobs) {
    if (raw.isSample || raw.approvalStatus === 'closed' || raw.approvalStatus === 'rejected') continue;
    const job = normalizeJobRecord(raw);
    const sig = `${job.title.toLowerCase()}|${job.companyName.toLowerCase()}|${job.destinationCountry.toLowerCase()}`;
    byId.set(job.id, job);
    bySig.add(sig);
  }

  for (const raw of seededJobs) {
    const job = normalizeJobRecord(raw);
    if (!byId.has(job.id)) {
      const sig = `${job.title.toLowerCase()}|${job.companyName.toLowerCase()}|${job.destinationCountry.toLowerCase()}`;
      if (!bySig.has(sig)) {
        byId.set(job.id, job);
        bySig.add(sig);
      }
    }
  }

  return Array.from(byId.values());
}

export function computeDatabaseStats(jobs: JobRecord[], companiesFallback = 0): SeedDatasetStats {
  const countries = new Set<string>();
  const companies = new Set<string>();
  const sources = new Set<string>();
  let visaSponsored = 0;
  let casual = 0;
  let professional = 0;

  for (const j of jobs) {
    if (j.destinationCountry) countries.add(j.destinationCountry);
    if (j.companyName) companies.add(j.companyName.toLowerCase());
    if (j.sourceName) sources.add(j.sourceName);
    if (j.visaSponsorship || j.sponsorshipStatus === 'confirmed' || j.sponsorshipStatus === 'subject_to_eligibility') {
      visaSponsored += 1;
    }
    if (CASUAL_CATEGORIES.has(j.category)) casual += 1;
    else professional += 1;
  }

  return {
    totalJobs: jobs.length,
    totalCountries: countries.size,
    totalCompanies: companies.size > 0 ? companies.size : companiesFallback,
    totalVisaSponsored: visaSponsored,
    totalCasualJobs: casual,
    totalProfessionalJobs: professional,
    totalRemoteJobs: 0,
    connectedSources: sources.size,
  };
}

export function buildHomepageSections(jobs: JobRecord[]): JobDatabaseSections {
  const active = jobs.filter((j) => !isExpiredJob(j.deadline));
  const prioritized = interleaveTopJobs(
    [...active].sort((a, b) => {
      const diff = getPopularJobPriority(b) - getPopularJobPriority(a);
      if (diff !== 0) return diff;
      return (b.publishedAt || '').localeCompare(a.publishedAt || '');
    })
  );
  const warehouseRe = /\b(warehouse|factory|production|assembly|packer|picker|forklift|plant|operator)\b/i;

  return {
    popular: prioritized.slice(0, 24),
    latestInternational: [...active]
      .sort((a, b) => {
        const pDiff =
          (INTERNATIONAL_PRIORITY_COUNTRIES.has(b.destinationCountry) ? 1 : 0) -
          (INTERNATIONAL_PRIORITY_COUNTRIES.has(a.destinationCountry) ? 1 : 0);
        if (pDiff !== 0) return pDiff;
        const sDiff = getPopularJobPriority(b) - getPopularJobPriority(a);
        if (sDiff !== 0) return sDiff;
        return (b.publishedAt || '').localeCompare(a.publishedAt || '');
      })
      .slice(0, 4),
    visaSponsorship: prioritized
      .filter((j) => j.visaSponsorship || j.sponsorshipStatus === 'confirmed' || j.sponsorshipStatus === 'subject_to_eligibility')
      .slice(0, 4),
    healthcare: prioritized
      .filter(
        (j) =>
          j.category === 'Healthcare and Medical' ||
          j.category === 'Nursing and Caregiving' ||
          j.category === 'Domestic and Home Care' ||
          NURSING_CARE_RE.test(j.title)
      )
      .slice(0, 4),
    casual: prioritized.filter((j) => CASUAL_CATEGORIES.has(j.category) || CASUAL_POPULAR_RE.test(j.title)).slice(0, 4),
    drivingLogistics: prioritized
      .filter((j) => j.category === 'Driving' || j.category === 'Transport and Logistics' || DRIVING_POPULAR_RE.test(j.title))
      .slice(0, 4),
    warehouseFactory: prioritized
      .filter((j) => j.category === 'Warehouse and Factory' || j.category === 'Manufacturing' || warehouseRe.test(j.title))
      .slice(0, 4),
    hospitality: prioritized
      .filter(
        (j) => j.category === 'Hospitality and Tourism' || j.category === 'Hotels and Restaurants' || HOSPITALITY_POPULAR_RE.test(j.title)
      )
      .slice(0, 4),
    professional: [...active]
      .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''))
      .filter((j) => PROFESSIONAL_CATEGORIES.has(j.category))
      .slice(0, 4),
  };
}

export function assignUniqueFeaturedImages(jobs: JobRecord[], maxCount = FEATURED_REGISTRY.length): AssignedFeaturedJob[] {
  const usedJobIds = new Set<string>();
  const result: AssignedFeaturedJob[] = [];

  for (const asset of FEATURED_REGISTRY) {
    if (result.length >= maxCount) break;
    const match = jobs.find(
      (job) => !usedJobIds.has(job.id) && asset.matcher.test(`${job.title} ${job.category} ${job.industry || ''}`)
    );
    if (match) {
      usedJobIds.add(match.id);
      result.push({
        job: match,
        imageUrl: asset.imageUrl,
        imageAlt: `${match.title} — ${asset.alt}`,
      });
    }
  }
  return result;
}

export function filterAndSortJobs(
  jobs: JobRecord[],
  filters: JobFilterState,
  savedIds: Set<string>,
  recommendedCategory?: string | null,
  recommendedCountry?: string | null
): JobRecord[] {
  const q = filters.query.trim().toLowerCase();
  const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
  const aliasMap: Record<string, string> = {
    uk: 'united kingdom',
    usa: 'united states',
    us: 'united states',
    uae: 'united arab emirates',
    dubai: 'united arab emirates',
    nz: 'new zealand',
    ksa: 'saudi arabia',
    swiss: 'switzerland',
    holland: 'netherlands',
    lux: 'luxembourg',
  };
  const internRe = /\b(intern|internship|apprentice|apprenticeship|trainee|working student|graduate)\b/i;

  const filtered = jobs.filter((job) => {
    if (isExpiredJob(job.deadline)) return false;
    if (filters.savedOnly && !savedIds.has(job.id)) return false;

    if (filters.internshipsOnly) {
      const isIntern =
        ['Internship', 'Apprenticeship', 'Graduate Trainee'].includes(job.employmentType) || internRe.test(job.title);
      if (!isIntern) return false;
    }

    if (filters.visaFilter === 'any_sponsored') {
      if (!job.visaSponsorship && job.sponsorshipStatus !== 'confirmed' && job.sponsorshipStatus !== 'subject_to_eligibility') {
        return false;
      }
    } else if (filters.visaFilter === 'confirmed') {
      if (job.sponsorshipStatus !== 'confirmed' && !job.visaSponsorship) return false;
    } else if (filters.visaFilter === 'subject_to_eligibility') {
      if (job.sponsorshipStatus !== 'subject_to_eligibility') return false;
    } else if (filters.visaFilter === 'unconfirmed') {
      if (job.visaSponsorship || job.sponsorshipStatus === 'confirmed') return false;
    }

    if (filters.country !== 'All' && job.destinationCountry !== filters.country) return false;
    if (filters.category !== 'All' && job.category !== filters.category) return false;
    if (filters.industry !== 'All' && (job.industry || '') !== filters.industry) return false;
    if (filters.employmentType !== 'All' && job.employmentType !== filters.employmentType) return false;
    if (filters.experience !== 'All' && job.experienceLevel !== filters.experience) return false;

    if (filters.qualification !== 'All') {
      const firstWord = filters.qualification.toLowerCase().split(' ')[0];
      if (!`${job.qualifications || ''} ${job.description}`.toLowerCase().includes(firstWord)) return false;
    }

    if (tokens.length > 0) {
      const hay = [
        job.title,
        job.companyName,
        job.destinationCountry,
        job.location,
        job.city || '',
        job.category,
        job.industry || '',
        job.employmentType,
        job.sourceName || '',
        job.shortDescription,
        job.qualifications || '',
        job.description,
      ]
        .join(' ')
        .toLowerCase();

      const matches = tokens.every(
        (token) =>
          hay.includes(token) ||
          (aliasMap[token] ? hay.includes(aliasMap[token]) : false) ||
          (token.length > 4 && token.endsWith('s') && hay.includes(token.slice(0, -1)))
      );
      if (!matches) return false;
    }
    return true;
  });

  if (filters.sort === 'salary_high') {
    return [...filtered].sort((a, b) => (b.salaryMax ?? b.salaryMin ?? -1) - (a.salaryMax ?? a.salaryMin ?? -1));
  }
  if (filters.sort === 'salary_low') {
    return [...filtered].sort(
      (a, b) => (a.salaryMin ?? a.salaryMax ?? Number.MAX_SAFE_INTEGER) - (b.salaryMin ?? b.salaryMax ?? Number.MAX_SAFE_INTEGER)
    );
  }
  if (filters.sort === 'recommended') {
    const recCat = (recommendedCategory || '').toLowerCase();
    const recCtry = (recommendedCountry || '').toLowerCase();
    return [...filtered].sort((a, b) => {
      const scoreA =
        getPopularJobPriority(a) +
        (recCat && a.category.toLowerCase() === recCat ? 25 : 0) +
        (recCtry && a.destinationCountry.toLowerCase() === recCtry ? 15 : 0);
      const scoreB =
        getPopularJobPriority(b) +
        (recCat && b.category.toLowerCase() === recCat ? 25 : 0) +
        (recCtry && b.destinationCountry.toLowerCase() === recCtry ? 15 : 0);
      if (scoreB !== scoreA) return scoreB - scoreA;
      return (b.publishedAt || '').localeCompare(a.publishedAt || '');
    });
  }

  return interleaveTopJobs(
    [...filtered].sort((a, b) => {
      const sDiff = (a.isSample ? 1 : 0) - (b.isSample ? 1 : 0);
      if (sDiff !== 0) return sDiff;
      const pDiff = getPopularJobPriority(b) - getPopularJobPriority(a);
      if (pDiff !== 0) return pDiff;
      return (b.publishedAt || '').localeCompare(a.publishedAt || '');
    })
  );
}

function splitToBriefBullets(raw?: string | null, maxItems = 4): string[] {
  if (!raw || !raw.trim()) return [];
  const cleaned = raw.trim();
  if (/^see\s+official\s+listing$/i.test(cleaned)) return [];
  return cleaned
    .split(/\r?\n|•|;\s+|\.\s+(?=[A-Z])/)
    .map((s) => s.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter((s) => s.length >= 8 && s.length <= 140)
    .slice(0, maxItems);
}

function shortenDescription(raw?: string | null, maxChars = 260): string {
  if (!raw || !raw.trim()) return '';
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxChars) return cleaned;
  const cut = cleaned.slice(0, maxChars);
  const sentenceEnd = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '));
  if (sentenceEnd > 90) return cut.slice(0, sentenceEnd + 1).trim();
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 100 ? cut.slice(0, lastSpace) : cut).trim()}...`;
}

export function getBriefJobDetails(job: JobRecord): BriefJobDetails {
  const cat = (job.category || '').toLowerCase();
  const hay = `${job.title} ${cat}`.toLowerCase();

  let defaults: [string[], string[], string[]];

  if (cat === 'nursing and caregiving' || /nurse|nursing|caregiv|care worker|elderly|home care|midwife/.test(hay)) {
    defaults = [
      [
        'Degree or diploma in Nursing with active license (for Nurse roles)',
        'Care Certificate / CNA training and background check (for Care roles)',
        'Good English communication and commitment to patient safety',
      ],
      ['Patient Care', 'Vital Signs', 'Infection Control', 'Teamwork', 'Record Keeping'],
      [
        'Provide safe, compassionate daily care or sample collection on site',
        'Monitor patient comfort and update clinical care records',
        'Work closely with nurses, doctors, and clinic support teams',
      ],
    ];
  } else if (cat === 'healthcare and medical' || /physician|doctor|pharmacist|therapist|clinical|medical officer/.test(hay)) {
    defaults = [
      [
        'Accredited medical, clinical, or allied health degree for the role',
        'Active professional registration or license where required',
        'Relevant clinical experience and clean background check',
      ],
      ['Clinical Care', 'Infection Control', 'Documentation', 'Patient Safety', 'Communication'],
      [
        'Support or treat patients physically at the clinic or hospital',
        'Maintain accurate, confidential medical records',
        'Coordinate patient care plans with healthcare colleagues',
      ],
    ];
  } else if (cat === 'cleaning and general labour' || /clean|janitor|sanitation|laundry|general labo/.test(hay)) {
    defaults = [
      [
        'No formal academic degree required; secondary school helpful',
        'Ability to follow hygiene and workplace safety checklists',
        'Reliable, punctual, and physically fit for on-site shift work',
      ],
      ['Sanitation', 'Safety Procedures', 'Attention to Detail', 'Time Management', 'Teamwork'],
      [
        'Clean and sanitize assigned rooms, floors, and communal areas',
        'Restock supplies and dispose of waste following safety rules',
        'Report hazards or maintenance issues promptly to supervisors',
      ],
    ];
  } else if (cat === 'warehouse and factory' || /warehouse|factory|picker|packer|storekeeper|forklift/.test(hay)) {
    defaults = [
      [
        'No formal degree required for general operative roles',
        'Comfortable with physical shift tasks and basic scanner use',
        'Valid forklift operator license required for forklift roles',
      ],
      ['Packing & Picking', 'Stock Handling', 'Safety Awareness', 'Reliability', 'Teamwork'],
      [
        'Pick, pack, sort, and label goods accurately for dispatch',
        'Receive deliveries and keep warehouse work areas safe and tidy',
        'Follow daily production targets and safety guidelines on site',
      ],
    ];
  } else if (cat === 'driving' || /driver|hgv|truck|courier|delivery|fleet/.test(hay)) {
    defaults = [
      [
        'Valid driving license matching the vehicle class (CDL/HGV/LGV for heavy trucks)',
        'Clean driving record and medical fitness check',
        'Basic route navigation and commercial driving experience preferred',
      ],
      ['Safe Driving', 'Route Planning', 'Vehicle Checks', 'Time Management', 'Customer Care'],
      [
        'Transport goods or passengers safely to scheduled destinations',
        'Complete pre-trip and post-trip vehicle safety inspections',
        'Keep accurate delivery logs and communicate with dispatch',
      ],
    ];
  } else if (
    cat === 'hotels and restaurants' ||
    cat === 'hospitality and tourism' ||
    /chef|cook|kitchen|waiter|waitress|hotel|restaurant|barista|housekeep/.test(hay)
  ) {
    defaults = [
      [
        'No formal degree required for entry-level kitchen or wait roles',
        'Food hygiene certificate helpful; culinary training for Chefs',
        'Friendly guest service attitude and flexible shift availability',
      ],
      ['Food Hygiene', 'Guest Service', 'Teamwork', 'Speed & Accuracy', 'Communication'],
      [
        'Prepare food, serve guests, or clean and restock rooms on site',
        'Follow strict food hygiene, sanitation, and safety standards',
        'Coordinate smoothly with kitchen, reception, and housekeeping teams',
      ],
    ];
  } else if (cat === 'security' || /security guard|security officer|patrol|cctv/.test(hay)) {
    defaults = [
      [
        'Secondary school certificate and clean criminal background check',
        'Valid security guard license (e.g. SIA badge) where required',
        'Good observation, calm judgment, and clear reporting skills',
      ],
      ['Access Control', 'Patrol & Monitoring', 'Incident Reporting', 'Calmness', 'Alertness'],
      [
        'Patrol premises and monitor entrances, alarms, and CCTV on shift',
        'Verify visitor passes and keep accurate site access logs',
        'Respond calmly to alarms, emergencies, and inquiries',
      ],
    ];
  } else if (
    cat === 'skilled trades' ||
    cat === 'construction' ||
    /electrician|plumber|welder|mechanic|carpenter|hvac|construction/.test(hay)
  ) {
    defaults = [
      [
        'Vocational trade certificate, diploma, or completed apprenticeship',
        'Relevant trade license where legally required',
        'Hands-on site safety and tool handling awareness',
      ],
      ['Troubleshooting', 'Safety Standards', 'Tool Operation', 'Quality Checks', 'Teamwork'],
      [
        'Install, inspect, repair, or maintain physical equipment on site',
        'Read work orders or blueprints and follow safety rules',
        'Record completed tasks and material needs accurately',
      ],
    ];
  } else if (
    ['information technology', 'software development', 'artificial intelligence', 'cybersecurity'].includes(cat) ||
    /software|developer|data scientist|devops|cloud|cyber/.test(hay)
  ) {
    defaults = [
      [
        'Degree or diploma in Computer Science, IT, or equivalent experience',
        'Proficiency with relevant languages, systems, and Git',
        'Strong troubleshooting and collaborative problem-solving skills',
      ],
      ['Software Design', 'Testing', 'Debugging', 'Version Control', 'Collaboration'],
      [
        'Design, build, test, and maintain reliable software or IT systems',
        'Review work and document technical processes clearly',
        'Collaborate with engineering and product teams to deliver results',
      ],
    ];
  } else {
    defaults = [
      [
        'High school diploma or relevant qualification for the role',
        'Clear communication skills and ability to work in a team on site',
        'Updated CV showing recent work or training history',
      ],
      ['Communication', 'Organization', 'Problem Solving', 'Reliability', 'Teamwork'],
      [
        'Carry out daily on-site tasks according to quality standards',
        'Collaborate with colleagues and supervisors on team goals',
        'Maintain accurate records and follow company procedures',
      ],
    ];
  }

  const baseDesc = shortenDescription(job.shortDescription || job.description, 260);
  const parsedQuals = splitToBriefBullets(job.qualifications, 4);
  const parsedResp = splitToBriefBullets(job.responsibilities, 3);

  return {
    description: baseDesc || `${cleanJobTitle(job.title)} role at ${job.companyName} in ${job.location}.`,
    qualifications: parsedQuals.length > 0 ? parsedQuals : defaults[0],
    keySkills: defaults[1],
    responsibilities: parsedResp.length > 0 ? parsedResp : defaults[2],
  };
}

export function sanitizeFirestoreId(raw: string, maxLen = 128): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, maxLen) || 'doc';
}
