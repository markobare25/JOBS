import 'dotenv/config';
import crypto from 'crypto';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Ephemeral signing secret fallback if PAYMENT_SIGNING_SECRET is not set
const RECEIPT_SIGNING_SECRET =
  process.env.PAYMENT_SIGNING_SECRET && process.env.PAYMENT_SIGNING_SECRET.trim().length > 0
    ? process.env.PAYMENT_SIGNING_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const OWNER_SIGNING_SECRET =
  process.env.OWNER_ACCESS_KEY && process.env.OWNER_ACCESS_KEY.trim().length > 0
    ? process.env.OWNER_ACCESS_KEY.trim()
    : RECEIPT_SIGNING_SECRET;

const DEFAULT_FEE_USD = 10;

const COUNTRY_CURRENCY_MAP: Record<string, string> = {
  Kenya: 'KES',
  Nigeria: 'NGN',
  Ghana: 'GHS',
  Uganda: 'UGX',
  Tanzania: 'TZS',
  'South Africa': 'ZAR',
  Ethiopia: 'ETB',
  Rwanda: 'RWF',
  Cameroon: 'XAF',
  Zambia: 'ZMW',
  Zimbabwe: 'USD',
  Senegal: 'XOF',
  "Côte d'Ivoire": 'XOF',
  'United Kingdom': 'GBP',
  Canada: 'CAD',
  'United States': 'USD',
  Germany: 'EUR',
  Australia: 'AUD',
  'New Zealand': 'NZD',
  Ireland: 'EUR',
  Netherlands: 'EUR',
  France: 'EUR',
  UAE: 'AED',
  Qatar: 'QAR',
  'Saudi Arabia': 'SAR',
};

const FEE_EXEMPT_COUNTRIES = new Set([
  'united kingdom',
  'canada',
  'australia',
  'new zealand',
  'germany',
  'ireland',
  'netherlands',
  'france',
]);

interface RatesCache {
  fetchedAt: number;
  timeLastUpdateUtc: string;
  provider: string;
  rates: Record<string, number>;
}

let ratesCache: RatesCache | null = null;
const RATES_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

// Idempotency store for initiated transaction references (in-memory ledger)
const initiatedPayments = new Map<
  string,
  {
    reference: string;
    userId: string;
    country: string;
    currency: string;
    usdAmount: number;
    localAmount: number;
    exchangeRate: number;
    rateDate: string;
    method: string;
    provider: string;
    status: 'pending' | 'confirmed' | 'failed';
    createdAt: string;
  }
>();

// In-memory store for owner verification submissions referenced by secure Telegram links
interface VerificationLedgerItem {
  type: 'employer' | 'job';
  id: string;
  title: string;
  companyName: string;
  country: string;
  registrationNumber?: string;
  businessLicenseNumber?: string;
  contactName?: string;
  email?: string;
  phone?: string;
  website?: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewerNotes?: string;
  submittedAt: string;
  decidedAt?: string;
}

const verificationLedger = new Map<string, VerificationLedgerItem>();
const sentTelegramNotifications = new Set<string>();

// External opportunities cache (15 minutes TTL)
interface ExternalJobDTO {
  id: string;
  employerId: string;
  title: string;
  companyName: string;
  companyLogo?: string;
  destinationCountry: string;
  location: string;
  city?: string;
  category: string;
  industry: string;
  workMode: 'on-site' | 'remote' | 'hybrid';
  salaryMin?: number;
  salaryMax?: number;
  salaryLabel: string;
  currency: string;
  employmentType: string;
  vacancies: number;
  experienceLevel: string;
  shortDescription: string;
  description: string;
  deadline: string;
  visaSponsorship: boolean;
  relocationAssistance: boolean;
  verifiedEmployer: boolean;
  isSample: boolean;
  isExternal: boolean;
  sourceName: string;
  sourceUrl: string;
  publishedAt: string;
  lastVerifiedAt: string;
  featured: boolean;
  approvalStatus: 'approved';
  tintKey: 'lavender' | 'periwinkle' | 'stone' | 'sage';
  imageKey: string;
}

interface ExternalCompanyDTO {
  id: string;
  name: string;
  logoUrl?: string;
  country: string;
  industry: string;
  description: string;
  careersUrl: string;
  vacancyCount: number;
  verified: boolean;
  isExternal: boolean;
  sourceName: string;
}

interface ExternalFeedCache {
  fetchedAt: number;
  jobs: ExternalJobDTO[];
  companies: ExternalCompanyDTO[];
  sources: { name: string; ok: boolean; count: number; note?: string }[];
  lastVerifiedAt: string;
}

let externalCache: ExternalFeedCache | null = null;
const EXTERNAL_CACHE_TTL_MS = 15 * 60 * 1000;

function sanitizeTelegramField(value: unknown, maxLen = 180): string {
  if (typeof value !== 'string') return 'Not provided';
  const cleaned = value.replace(/[\r\n]+/g, ' ').trim().slice(0, maxLen);
  return cleaned || 'Not provided';
}

function safeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeExternalUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  try {
    const u = new URL(raw.trim());
    if (u.protocol === 'https:' || u.protocol === 'http:') {
      return u.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function stripHtml(html: unknown, maxLen = 1800): string {
  if (typeof html !== 'string') return '';
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function isValidReference(ref: string): boolean {
  return /^[A-Za-z0-9_-]{6,80}$/.test(ref);
}

function signReceipt(payload: string): string {
  return crypto.createHmac('sha256', RECEIPT_SIGNING_SECRET).update(payload).digest('hex');
}

function signOwnerToken(type: 'employer' | 'job', id: string): string {
  return crypto.createHmac('sha256', OWNER_SIGNING_SECRET).update(`${type}:${id}`).digest('hex').slice(0, 48);
}

function verifyOwnerToken(type: string, id: string, token: string): boolean {
  if ((type !== 'employer' && type !== 'job') || !id || !token) return false;
  const expected = signOwnerToken(type, id);
  const a = Buffer.from(expected);
  const b = Buffer.from(token);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function verifyOwnerPasscode(passcode: string): boolean {
  const configured = process.env.OWNER_ACCESS_KEY?.trim();
  if (!configured || !passcode) return false;
  const a = Buffer.from(configured);
  const b = Buffer.from(passcode.trim());
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function inferCategory(title: string, tags: string[] = []): string {
  const text = `${title} ${tags.join(' ')}`.toLowerCase();
  if (/(nurse|health|medical|clinical|pharmac|doctor|therap)/.test(text)) return 'Healthcare and Nursing';
  if (/(caregiv|care worker|elderly|support worker)/.test(text)) return 'Caregiving';
  if (/(hotel|hospitality|chef|kitchen|housekeep|restaurant|barista|waiter)/.test(text)) return 'Hospitality and Hotels';
  if (/(driver|logistic|warehouse|freight|supply chain|delivery|courier)/.test(text)) return 'Driving and Logistics';
  if (/(construct|carpenter|plumb|electrician|weld|mason|site)/.test(text)) return 'Construction';
  if (/(farm|agri|harvest|horticult)/.test(text)) return 'Agriculture';
  if (/(manufactur|factory|assembl|machine operator|production)/.test(text)) return 'Manufacturing';
  if (/(engineer|mechanical|civil|electrical|structural|industrial)/.test(text)) return 'Engineering';
  if (/(finance|account|audit|payroll|bookkeep|billing)/.test(text)) return 'Finance and Accounting';
  if (/(market|sales|growth|seo|account executive|bdr|business dev)/.test(text)) return 'Marketing and Sales';
  if (/(teacher|tutor|instructor|curriculum|education|trainer)/.test(text)) return 'Education and Training';
  if (/(customer support|customer service|success|helpdesk|call center)/.test(text)) return 'Customer Service';
  if (/(security|guard|safety officer)/.test(text)) return 'Security';
  if (/(clean|janitor|domestic)/.test(text)) return 'Cleaning and Domestic Services';
  return 'IT and Technology';
}

function inferIndustry(category: string): string {
  if (category.includes('Health') || category.includes('Caregiv')) return 'Healthcare';
  if (category.includes('Hospitality')) return 'Hospitality & Tourism';
  if (category.includes('Driving') || category.includes('Warehouse')) return 'Transport & Logistics';
  if (category.includes('Construct')) return 'Construction & Trades';
  if (category.includes('Agri')) return 'Agriculture & Agribusiness';
  if (category.includes('Manufactur')) return 'Manufacturing';
  if (category.includes('Engineer')) return 'Energy & Engineering';
  if (category.includes('Finance')) return 'Financial Services';
  if (category.includes('Education')) return 'Education & Research';
  if (category.includes('Customer') || category.includes('Marketing')) return 'Retail & Customer Service';
  if (category.includes('Security') || category.includes('Clean')) return 'Security & Facilities';
  return 'Technology';
}

function inferEmploymentType(title: string, rawType = '', tags: string[] = []): string {
  const combined = `${title} ${rawType} ${tags.join(' ')}`.toLowerCase();
  if (/(intern|internship)/.test(combined)) return 'Internship';
  if (/(apprentice)/.test(combined)) return 'Apprenticeship';
  if (/(graduate|trainee|junior program)/.test(combined)) return 'Graduate Trainee';
  if (/(seasonal)/.test(combined)) return 'Seasonal';
  if (/(part[\s-]?time)/.test(combined)) return 'Part-time';
  if (/(casual)/.test(combined)) return 'Casual';
  if (/(temp|temporary)/.test(combined)) return 'Temporary';
  if (/(contract|freelance|consultant)/.test(combined)) return 'Contract';
  if (/(remote)/.test(rawType.toLowerCase())) return 'Remote';
  return 'Full-time';
}

function inferCountry(location: string, fallback = 'Remote / Worldwide'): string {
  const loc = location.toLowerCase();
  if (!loc || loc === 'worldwide' || loc === 'anywhere' || loc === 'global') return 'Remote / Worldwide';
  const pairs: [string, string][] = [
    ['united kingdom', 'United Kingdom'], ['uk', 'United Kingdom'], ['london', 'United Kingdom'], ['manchester', 'United Kingdom'],
    ['germany', 'Germany'], ['berlin', 'Germany'], ['munich', 'Germany'], ['hamburg', 'Germany'], ['deutschland', 'Germany'],
    ['canada', 'Canada'], ['toronto', 'Canada'], ['vancouver', 'Canada'], ['calgary', 'Canada'],
    ['united states', 'United States'], ['usa', 'United States'], ['us only', 'United States'], ['new york', 'United States'], ['san francisco', 'United States'],
    ['australia', 'Australia'], ['sydney', 'Australia'], ['melbourne', 'Australia'], ['brisbane', 'Australia'],
    ['new zealand', 'New Zealand'], ['auckland', 'New Zealand'],
    ['ireland', 'Ireland'], ['dublin', 'Ireland'], ['cork', 'Ireland'],
    ['netherlands', 'Netherlands'], ['amsterdam', 'Netherlands'], ['rotterdam', 'Netherlands'],
    ['france', 'France'], ['paris', 'France'], ['lyon', 'France'],
    ['uae', 'UAE'], ['dubai', 'UAE'], ['abu dhabi', 'UAE'],
    ['qatar', 'Qatar'], ['doha', 'Qatar'],
    ['saudi', 'Saudi Arabia'], ['riyadh', 'Saudi Arabia'],
    ['kenya', 'Kenya'], ['nairobi', 'Kenya'],
    ['nigeria', 'Nigeria'], ['lagos', 'Nigeria'],
    ['ghana', 'Ghana'], ['accra', 'Ghana'],
    ['uganda', 'Uganda'], ['kampala', 'Uganda'],
    ['tanzania', 'Tanzania'], ['dar es salaam', 'Tanzania'],
    ['south africa', 'South Africa'], ['cape town', 'South Africa'], ['johannesburg', 'South Africa'],
    ['rwanda', 'Rwanda'], ['kigali', 'Rwanda'],
    ['ethiopia', 'Ethiopia'], ['addis ababa', 'Ethiopia'],
  ];
  for (const [needle, country] of pairs) {
    if (loc.includes(needle)) return country;
  }
  return fallback;
}

function inferImageKey(category: string): string {
  if (category.includes('Health') || category.includes('Caregiv')) return 'healthcare';
  if (category.includes('Hospitality')) return 'hospitality';
  if (category.includes('Driving') || category.includes('Warehouse') || category.includes('Construct')) return 'logistics';
  return 'technology';
}

const TINT_KEYS: ('lavender' | 'periwinkle' | 'stone' | 'sage')[] = ['lavender', 'periwinkle', 'stone', 'sage'];

async function fetchJsonWithTimeout(url: string, timeoutMs = 9000): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'TerralinkCareers/1.0 (https://terralinkcareers.com)',
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchExternalOpportunities(): Promise<ExternalFeedCache> {
  const now = Date.now();
  if (externalCache && now - externalCache.fetchedAt < EXTERNAL_CACHE_TTL_MS) {
    return externalCache;
  }

  const nowIso = new Date().toISOString().split('T')[0];
  const jobs: ExternalJobDTO[] = [];
  const sources: { name: string; ok: boolean; count: number; note?: string }[] = [];

  // 1. Arbeitnow public job board API (Europe & Remote)
  try {
    const payload = (await fetchJsonWithTimeout('https://www.arbeitnow.com/api/job-board-api')) as {
      data?: {
        slug?: string;
        company_name?: string;
        title?: string;
        description?: string;
        remote?: boolean;
        url?: string;
        tags?: string[];
        job_types?: string[];
        location?: string;
        created_at?: number;
      }[];
    };
    const rows = Array.isArray(payload.data) ? payload.data.slice(0, 35) : [];
    let count = 0;
    for (const item of rows) {
      const url = sanitizeExternalUrl(item.url);
      if (!url || !item.title || !item.company_name) continue;
      const tags = Array.isArray(item.tags) ? item.tags : [];
      const jobTypes = Array.isArray(item.job_types) ? item.job_types : [];
      const category = inferCategory(item.title, tags);
      const location = safeString(item.location, 100) || (item.remote ? 'Remote' : 'Europe');
      const publishedAt = item.created_at
        ? new Date(item.created_at * 1000).toISOString().split('T')[0]
        : nowIso;
      const desc = stripHtml(item.description, 1800);
      jobs.push({
        id: `ext-arb-${crypto.createHash('sha1').update(url).digest('hex').slice(0, 12)}`,
        employerId: 'external-arbeitnow',
        title: safeString(item.title, 140),
        companyName: safeString(item.company_name, 140),
        destinationCountry: inferCountry(location, item.remote ? 'Remote / Worldwide' : 'Germany'),
        location,
        city: location.split(',')[0]?.trim().slice(0, 80),
        category,
        industry: inferIndustry(category),
        workMode: item.remote ? 'remote' : 'on-site',
        salaryLabel: 'See official listing',
        currency: 'EUR',
        employmentType: inferEmploymentType(item.title, jobTypes.join(' '), tags),
        vacancies: 1,
        experienceLevel: tags.some((t) => /senior/i.test(t)) ? 'Senior / Lead' : tags.some((t) => /junior|entry|intern/i.test(t)) ? 'Entry Level (0–1 yr)' : '1–3 years',
        shortDescription: desc.slice(0, 200) || `Open role at ${item.company_name}. Apply via the official employer/board link.`,
        description: desc || `Published via Arbeitnow for ${item.company_name}. Review full requirements on the official listing.`,
        deadline: 'Open until filled',
        visaSponsorship: /visa/i.test(desc),
        relocationAssistance: /relocat/i.test(desc),
        verifiedEmployer: false,
        isSample: false,
        isExternal: true,
        sourceName: 'Arbeitnow',
        sourceUrl: url,
        publishedAt,
        lastVerifiedAt: nowIso,
        featured: count < 2,
        approvalStatus: 'approved',
        tintKey: TINT_KEYS[count % TINT_KEYS.length],
        imageKey: inferImageKey(category),
      });
      count++;
    }
    sources.push({ name: 'Arbeitnow', ok: true, count });
  } catch (err) {
    sources.push({ name: 'Arbeitnow', ok: false, count: 0, note: err instanceof Error ? err.message : 'Unavailable' });
  }

  // 2. Remotive public remote jobs API
  try {
    const payload = (await fetchJsonWithTimeout('https://remotive.com/api/remote-jobs?limit=35')) as {
      jobs?: {
        id?: number;
        url?: string;
        title?: string;
        company_name?: string;
        company_logo?: string;
        category?: string;
        job_type?: string;
        publication_date?: string;
        candidate_required_location?: string;
        salary?: string;
        description?: string;
        tags?: string[];
      }[];
    };
    const rows = Array.isArray(payload.jobs) ? payload.jobs.slice(0, 35) : [];
    let count = 0;
    for (const item of rows) {
      const url = sanitizeExternalUrl(item.url);
      if (!url || !item.title || !item.company_name) continue;
      const tags = Array.isArray(item.tags) ? item.tags : [];
      const category = inferCategory(item.title, [...tags, item.category || '']);
      const location = safeString(item.candidate_required_location, 100) || 'Worldwide (Remote)';
      const desc = stripHtml(item.description, 1800);
      const publishedAt = item.publication_date ? item.publication_date.slice(0, 10) : nowIso;
      jobs.push({
        id: `ext-rem-${item.id || crypto.createHash('sha1').update(url).digest('hex').slice(0, 10)}`,
        employerId: 'external-remotive',
        title: safeString(item.title, 140),
        companyName: safeString(item.company_name, 140),
        companyLogo: sanitizeExternalUrl(item.company_logo) || undefined,
        destinationCountry: inferCountry(location, 'Remote / Worldwide'),
        location,
        city: 'Remote',
        category,
        industry: inferIndustry(category),
        workMode: 'remote',
        salaryLabel: safeString(item.salary, 80) || 'See official listing',
        currency: 'USD',
        employmentType: inferEmploymentType(item.title, item.job_type || '', tags),
        vacancies: 1,
        experienceLevel: /senior|lead|staff|principal/i.test(item.title) ? 'Senior / Lead' : /intern|junior/i.test(item.title) ? 'Entry Level (0–1 yr)' : '1–3 years',
        shortDescription: desc.slice(0, 200) || `Remote opportunity at ${item.company_name}.`,
        description: desc || `Published via Remotive for ${item.company_name}.`,
        deadline: 'Open until filled',
        visaSponsorship: false,
        relocationAssistance: false,
        verifiedEmployer: false,
        isSample: false,
        isExternal: true,
        sourceName: 'Remotive',
        sourceUrl: url,
        publishedAt,
        lastVerifiedAt: nowIso,
        featured: count < 2,
        approvalStatus: 'approved',
        tintKey: TINT_KEYS[(count + 1) % TINT_KEYS.length],
        imageKey: inferImageKey(category),
      });
      count++;
    }
    sources.push({ name: 'Remotive', ok: true, count });
  } catch (err) {
    sources.push({ name: 'Remotive', ok: false, count: 0, note: err instanceof Error ? err.message : 'Unavailable' });
  }

  // 3. RemoteOK public JSON feed
  try {
    const payload = await fetchJsonWithTimeout('https://remoteok.com/api');
    const rows = Array.isArray(payload) ? payload.slice(1, 31) : [];
    let count = 0;
    for (const raw of rows) {
      const item = raw as {
        id?: string | number;
        url?: string;
        apply_url?: string;
        position?: string;
        company?: string;
        company_logo?: string;
        location?: string;
        salary_min?: number;
        salary_max?: number;
        date?: string;
        description?: string;
        tags?: string[];
      };
      const url = sanitizeExternalUrl(item.apply_url || item.url);
      if (!url || !item.position || !item.company) continue;
      const tags = Array.isArray(item.tags) ? item.tags : [];
      const category = inferCategory(item.position, tags);
      const location = safeString(item.location, 100) || 'Worldwide (Remote)';
      const desc = stripHtml(item.description, 1800);
      const hasSal = typeof item.salary_min === 'number' && item.salary_min > 0;
      const salaryLabel = hasSal
        ? `$${Math.round(item.salary_min!).toLocaleString()}${item.salary_max ? ` – $${Math.round(item.salary_max).toLocaleString()}` : '+'} / yr`
        : 'See official listing';
      jobs.push({
        id: `ext-rok-${item.id || crypto.createHash('sha1').update(url).digest('hex').slice(0, 10)}`,
        employerId: 'external-remoteok',
        title: safeString(item.position, 140),
        companyName: safeString(item.company, 140),
        companyLogo: sanitizeExternalUrl(item.company_logo) || undefined,
        destinationCountry: inferCountry(location, 'Remote / Worldwide'),
        location,
        city: 'Remote',
        category,
        industry: inferIndustry(category),
        workMode: 'remote',
        salaryMin: hasSal ? item.salary_min : undefined,
        salaryMax: typeof item.salary_max === 'number' && item.salary_max > 0 ? item.salary_max : undefined,
        salaryLabel,
        currency: 'USD',
        employmentType: inferEmploymentType(item.position, 'remote', tags),
        vacancies: 1,
        experienceLevel: /senior|lead|staff|director/i.test(item.position) ? 'Senior / Lead' : /intern|junior/i.test(item.position) ? 'Entry Level (0–1 yr)' : '1–3 years',
        shortDescription: desc.slice(0, 200) || `Remote role at ${item.company}.`,
        description: desc || `Published via RemoteOK for ${item.company}.`,
        deadline: 'Open until filled',
        visaSponsorship: /visa/i.test(desc),
        relocationAssistance: false,
        verifiedEmployer: false,
        isSample: false,
        isExternal: true,
        sourceName: 'RemoteOK',
        sourceUrl: url,
        publishedAt: item.date ? item.date.slice(0, 10) : nowIso,
        lastVerifiedAt: nowIso,
        featured: false,
        approvalStatus: 'approved',
        tintKey: TINT_KEYS[(count + 2) % TINT_KEYS.length],
        imageKey: inferImageKey(category),
      });
      count++;
    }
    sources.push({ name: 'RemoteOK', ok: true, count });
  } catch (err) {
    sources.push({ name: 'RemoteOK', ok: false, count: 0, note: err instanceof Error ? err.message : 'Unavailable' });
  }

  // 4. Optional Adzuna API (server-side only when keys are configured in Secrets)
  const adzunaAppId = process.env.ADZUNA_APP_ID?.trim();
  const adzunaAppKey = process.env.ADZUNA_APP_KEY?.trim();
  if (adzunaAppId && adzunaAppKey) {
    try {
      const markets = ['gb', 'ca', 'de'];
      let adzunaCount = 0;
      for (const cc of markets) {
        const adUrl = `https://api.adzuna.com/v1/api/jobs/${cc}/search/1?app_id=${encodeURIComponent(adzunaAppId)}&app_key=${encodeURIComponent(adzunaAppKey)}&results_per_page=10&content-type=application/json`;
        const payload = (await fetchJsonWithTimeout(adUrl)) as {
          results?: {
            id?: string;
            title?: string;
            description?: string;
            redirect_url?: string;
            created?: string;
            salary_min?: number;
            salary_max?: number;
            contract_type?: string;
            location?: { display_name?: string };
            company?: { display_name?: string };
            category?: { label?: string };
          }[];
        };
        const countryMap: Record<string, string> = { gb: 'United Kingdom', ca: 'Canada', de: 'Germany' };
        const currMap: Record<string, string> = { gb: 'GBP', ca: 'CAD', de: 'EUR' };
        for (const item of payload.results || []) {
          const url = sanitizeExternalUrl(item.redirect_url);
          if (!url || !item.title || !item.company?.display_name) continue;
          const cat = inferCategory(item.title, [item.category?.label || '']);
          const desc = stripHtml(item.description, 1500);
          jobs.push({
            id: `ext-adz-${cc}-${item.id || crypto.createHash('sha1').update(url).digest('hex').slice(0, 8)}`,
            employerId: 'external-adzuna',
            title: stripHtml(item.title, 140),
            companyName: safeString(item.company.display_name, 140),
            destinationCountry: countryMap[cc] || 'United Kingdom',
            location: safeString(item.location?.display_name, 120) || countryMap[cc],
            city: safeString(item.location?.display_name?.split(',')[0], 80),
            category: cat,
            industry: inferIndustry(cat),
            workMode: /remote/i.test(`${item.title} ${desc}`) ? 'remote' : 'on-site',
            salaryMin: item.salary_min,
            salaryMax: item.salary_max,
            salaryLabel:
              item.salary_min && item.salary_max
                ? `${currMap[cc]} ${Math.round(item.salary_min).toLocaleString()} – ${Math.round(item.salary_max).toLocaleString()} / yr`
                : 'See official listing',
            currency: currMap[cc] || 'USD',
            employmentType: inferEmploymentType(item.title, item.contract_type || ''),
            vacancies: 1,
            experienceLevel: '1–3 years',
            shortDescription: desc.slice(0, 200),
            description: desc,
            deadline: 'Open until filled',
            visaSponsorship: /visa|sponsor/i.test(desc),
            relocationAssistance: /relocat/i.test(desc),
            verifiedEmployer: false,
            isSample: false,
            isExternal: true,
            sourceName: 'Adzuna',
            sourceUrl: url,
            publishedAt: item.created ? item.created.slice(0, 10) : nowIso,
            lastVerifiedAt: nowIso,
            featured: false,
            approvalStatus: 'approved',
            tintKey: TINT_KEYS[adzunaCount % TINT_KEYS.length],
            imageKey: inferImageKey(cat),
          });
          adzunaCount++;
        }
      }
      sources.push({ name: 'Adzuna', ok: true, count: adzunaCount });
    } catch (err) {
      sources.push({ name: 'Adzuna', ok: false, count: 0, note: err instanceof Error ? err.message : 'Unavailable' });
    }
  } else {
    sources.push({ name: 'Adzuna', ok: false, count: 0, note: 'Optional API keys not configured' });
  }

  // Derive genuine active hiring companies from live jobs
  const companyMap = new Map<string, ExternalCompanyDTO>();
  for (const job of jobs) {
    const key = job.companyName.toLowerCase();
    const existing = companyMap.get(key);
    if (existing) {
      existing.vacancyCount += 1;
      if (!existing.logoUrl && job.companyLogo) existing.logoUrl = job.companyLogo;
    } else {
      companyMap.set(key, {
        id: `ext-co-${crypto.createHash('sha1').update(key).digest('hex').slice(0, 10)}`,
        name: job.companyName,
        logoUrl: job.companyLogo,
        country: job.destinationCountry,
        industry: job.industry,
        description: `Actively recruiting via ${job.sourceName}. Explore current open roles directly on the official application page.`,
        careersUrl: job.sourceUrl,
        vacancyCount: 1,
        verified: false,
        isExternal: true,
        sourceName: job.sourceName,
      });
    }
  }

  const companies = Array.from(companyMap.values()).sort((a, b) => b.vacancyCount - a.vacancyCount);

  externalCache = {
    fetchedAt: now,
    jobs,
    companies,
    sources,
    lastVerifiedAt: new Date(now).toISOString(),
  };
  return externalCache;
}

async function sendTelegramMessage(text: string): Promise<{ sent: boolean; reason?: string }> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!botToken || !chatId) {
    return { sent: false, reason: 'not_configured' };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        disable_web_page_preview: true,
      }),
    });
    if (!res.ok) {
      return { sent: false, reason: `telegram_http_${res.status}` };
    }
    return { sent: true };
  } catch (err) {
    console.error('Telegram API error:', err instanceof Error ? err.message : 'Unknown error');
    return { sent: false, reason: 'network_error' };
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchLiveExchangeRates(): Promise<RatesCache> {
  const now = Date.now();
  if (ratesCache && now - ratesCache.fetchedAt < RATES_CACHE_TTL_MS) {
    return ratesCache;
  }

  const configuredUrl = process.env.EXCHANGE_RATE_API_URL?.trim();
  const endpoint =
    configuredUrl && configuredUrl.startsWith('https://')
      ? configuredUrl
      : 'https://open.er-api.com/v6/latest/USD';

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(endpoint, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new Error(`Exchange rate provider returned HTTP ${response.status}`);
    }
    const data = (await response.json()) as {
      result?: string;
      time_last_update_utc?: string;
      rates?: Record<string, number>;
    };
    if (!data.rates || typeof data.rates !== 'object' || typeof data.rates.USD !== 'number') {
      throw new Error('Malformed exchange rate payload');
    }

    ratesCache = {
      fetchedAt: now,
      timeLastUpdateUtc: data.time_last_update_utc || new Date().toUTCString(),
      provider: 'open.er-api.com',
      rates: data.rates,
    };
    return ratesCache;
  } finally {
    clearTimeout(timeout);
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Basic security headers (no X-Frame-Options because preview runs in an iframe)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'terralink-careers-api', timestamp: new Date().toISOString() });
  });

  // Live international job & company discovery endpoint
  app.get('/api/opportunities/search', async (req: Request, res: Response) => {
    try {
      const feed = await fetchExternalOpportunities();
      const q = safeString(req.query.q, 100).toLowerCase();
      const country = safeString(req.query.country, 80);
      const category = safeString(req.query.category, 80);
      const employmentType = safeString(req.query.employmentType, 60);
      const workMode = safeString(req.query.workMode, 30);
      const onlyInternships = req.query.internships === 'true';

      let results = feed.jobs;
      if (onlyInternships) {
        results = results.filter((j) =>
          ['Internship', 'Apprenticeship', 'Graduate Trainee'].includes(j.employmentType) ||
          /(intern|apprentice|graduate|trainee)/i.test(j.title)
        );
      }
      if (country && country !== 'All') {
        results = results.filter((j) => j.destinationCountry.toLowerCase() === country.toLowerCase());
      }
      if (category && category !== 'All') {
        results = results.filter((j) => j.category === category);
      }
      if (employmentType && employmentType !== 'All') {
        results = results.filter((j) => j.employmentType.toLowerCase() === employmentType.toLowerCase());
      }
      if (workMode && workMode !== 'All') {
        results = results.filter((j) => j.workMode === workMode);
      }
      if (q) {
        results = results.filter(
          (j) =>
            j.title.toLowerCase().includes(q) ||
            j.companyName.toLowerCase().includes(q) ||
            j.location.toLowerCase().includes(q) ||
            j.destinationCountry.toLowerCase().includes(q) ||
            j.category.toLowerCase().includes(q)
        );
      }

      res.json({
        jobs: results,
        companies: feed.companies,
        sources: feed.sources,
        lastVerifiedAt: feed.lastVerifiedAt,
      });
    } catch (error) {
      res.status(502).json({
        error: 'Unable to fetch external opportunity feeds right now.',
        details: error instanceof Error ? error.message : 'Unknown error',
        jobs: [],
        companies: [],
        sources: [],
      });
    }
  });

  app.get('/api/opportunities/report-status', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/opportunities/report', async (req: Request, res: Response) => {
    const opportunityId = sanitizeTelegramField(req.body?.opportunityId, 160);
    const opportunityTitle = sanitizeTelegramField(req.body?.opportunityTitle, 180);
    const sourceName = sanitizeTelegramField(req.body?.sourceName, 80);
    const reason = sanitizeTelegramField(req.body?.reason, 120);
    const details = sanitizeTelegramField(req.body?.details, 600);
    const reporterEmail = sanitizeTelegramField(req.body?.reporterEmail, 160);

    if (opportunityId === 'Not provided' || reason === 'Not provided') {
      res.status(400).json({ error: 'Opportunity ID and report reason are required.' });
      return;
    }

    const reportRef = `RPT-${Date.now().toString(36).toUpperCase()}`;
    const text = [
      'SUSPICIOUS LISTING REPORT',
      'Terralink Careers',
      '',
      `Report Ref: ${reportRef}`,
      `Opportunity ID: ${opportunityId}`,
      `Title: ${opportunityTitle}`,
      `Source: ${sourceName}`,
      `Reason: ${reason}`,
      `Details: ${details}`,
      `Reporter: ${reporterEmail}`,
    ].join('\n');

    const sent = await sendTelegramMessage(text);
    res.json({ ok: true, reportRef, telegramSent: sent.sent });
  });

  app.get('/api/exchange-rates', async (req: Request, res: Response) => {
    try {
      const feeParam = Number(req.query.usd ?? DEFAULT_FEE_USD);
      const usdAmount = Number.isFinite(feeParam) && feeParam >= 0 && feeParam <= 100 ? feeParam : DEFAULT_FEE_USD;
      const cache = await fetchLiveExchangeRates();

      const supportedCurrencies = Array.from(new Set(Object.values(COUNTRY_CURRENCY_MAP)));
      const filteredRates: Record<string, number> = {};
      for (const code of supportedCurrencies) {
        if (typeof cache.rates[code] === 'number' && Number.isFinite(cache.rates[code])) {
          filteredRates[code] = cache.rates[code];
        }
      }

      const country = safeString(req.query.country, 80);
      const selectedCurrency = COUNTRY_CURRENCY_MAP[country] || 'USD';
      const rate = filteredRates[selectedCurrency] ?? 1;
      const localAmount = Number((usdAmount * rate).toFixed(selectedCurrency === 'UGX' || selectedCurrency === 'TZS' || selectedCurrency === 'RWF' ? 0 : 2));
      const isExemptCountry = FEE_EXEMPT_COUNTRIES.has(country.toLowerCase());

      res.json({
        base: 'USD',
        usdAmount,
        provider: cache.provider,
        updatedAt: cache.timeLastUpdateUtc,
        rates: filteredRates,
        selected: country
          ? {
              country,
              currency: selectedCurrency,
              rate,
              localAmount,
              feeExempt: isExemptCountry,
            }
          : null,
      });
    } catch (error) {
      res.status(502).json({
        error: 'Unable to reach live exchange rate service. Please try again in a moment.',
        details: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  app.get('/api/payments/config', (_req: Request, res: Response) => {
    const flutterwaveConfigured = Boolean(process.env.FLUTTERWAVE_SECRET_KEY?.trim());
    const mpesaConfigured = Boolean(
      process.env.MPESA_CONSUMER_KEY?.trim() &&
        process.env.MPESA_CONSUMER_SECRET?.trim() &&
        process.env.MPESA_SHORTCODE?.trim() &&
        process.env.MPESA_PASSKEY?.trim()
    );
    res.json({
      flutterwaveConfigured,
      mpesaConfigured,
      webhookConfigured: Boolean(process.env.FLUTTERWAVE_WEBHOOK_HASH?.trim()),
      mpesaEnvironment: process.env.MPESA_ENV === 'production' ? 'production' : 'sandbox',
      defaultFeeUsd: DEFAULT_FEE_USD,
    });
  });

  app.post('/api/payments/initiate', async (req: Request, res: Response) => {
    try {
      const userId = safeString(req.body?.userId, 128);
      const userEmail = safeString(req.body?.userEmail, 160);
      const userName = safeString(req.body?.userName, 120);
      const country = safeString(req.body?.country, 80);
      const method = safeString(req.body?.method, 60);
      const phone = safeString(req.body?.phone, 30);
      const idempotencyKey = safeString(req.body?.idempotencyKey, 80);
      const role = safeString(req.body?.role, 30);

      if (role === 'employer') {
        res.status(400).json({ error: 'Employer accounts are free and exempt from job seeker registration fees.' });
        return;
      }

      if (FEE_EXEMPT_COUNTRIES.has(country.toLowerCase())) {
        res.status(400).json({
          error: `Job seeker recruitment fees are disabled for ${country} under applicable compliance settings.`,
        });
        return;
      }

      const feeUsdInput = Number(req.body?.usdAmount ?? DEFAULT_FEE_USD);
      const usdAmount =
        Number.isFinite(feeUsdInput) && feeUsdInput >= 1 && feeUsdInput <= 100 ? feeUsdInput : DEFAULT_FEE_USD;

      if (!userId || !userEmail || !country || !method) {
        res.status(400).json({ error: 'Missing required payment details (userId, userEmail, country, method).' });
        return;
      }

      if (idempotencyKey && initiatedPayments.has(idempotencyKey)) {
        res.json({
          duplicatePrevented: true,
          transaction: initiatedPayments.get(idempotencyKey),
        });
        return;
      }

      const rates = await fetchLiveExchangeRates();
      const currency = COUNTRY_CURRENCY_MAP[country] || 'USD';
      const exchangeRate = rates.rates[currency] ?? 1;
      const decimals = currency === 'UGX' || currency === 'TZS' || currency === 'RWF' ? 0 : 2;
      const localAmount = Number((usdAmount * exchangeRate).toFixed(decimals));

      const reference = `TLK-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      const isKenyaMpesa = country === 'Kenya' && method.toLowerCase().includes('m-pesa');
      const provider = isKenyaMpesa ? 'mpesa' : 'flutterwave';

      const record = {
        reference,
        userId,
        country,
        currency,
        usdAmount,
        localAmount,
        exchangeRate,
        rateDate: rates.timeLastUpdateUtc,
        method,
        provider,
        status: 'pending' as const,
        createdAt: new Date().toISOString(),
      };

      // Real Flutterwave payment link creation when server secret is configured
      if (provider === 'flutterwave' && process.env.FLUTTERWAVE_SECRET_KEY?.trim()) {
        const appUrl = process.env.APP_URL?.trim() || `${req.protocol}://${req.get('host')}`;
        const flwRes = await fetch('https://api.flutterwave.com/v3/payments', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY.trim()}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            tx_ref: reference,
            amount: localAmount,
            currency,
            redirect_url: `${appUrl}/?payment_ref=${encodeURIComponent(reference)}`,
            customer: { email: userEmail, phonenumber: phone || undefined, name: userName || userEmail },
            customizations: {
              title: 'Terralink Careers Registration Fee',
              description: `USD ${usdAmount} recruitment agency/service fee (non-guarantee of employment or visa).`,
            },
          }),
        });
        const flwJson = (await flwRes.json()) as { status?: string; data?: { link?: string }; message?: string };
        if (flwRes.ok && flwJson.status === 'success' && flwJson.data?.link) {
          initiatedPayments.set(idempotencyKey || reference, record);
          res.json({
            status: 'redirect_required',
            paymentLink: flwJson.data.link,
            transaction: record,
          });
          return;
        }
        res.status(502).json({
          error: flwJson.message || 'Flutterwave could not create a payment checkout session.',
          transaction: record,
        });
        return;
      }

      // Real M-Pesa Daraja STK Push when server credentials are configured
      if (
        provider === 'mpesa' &&
        process.env.MPESA_CONSUMER_KEY?.trim() &&
        process.env.MPESA_CONSUMER_SECRET?.trim() &&
        process.env.MPESA_SHORTCODE?.trim() &&
        process.env.MPESA_PASSKEY?.trim()
      ) {
        if (!phone) {
          res.status(400).json({ error: 'Please provide your M-Pesa phone number in 2547XXXXXXXX format.' });
          return;
        }
        const mpesaBase =
          process.env.MPESA_ENV === 'production'
            ? 'https://api.safaricom.co.ke'
            : 'https://sandbox.safaricom.co.ke';
        const basicAuth = Buffer.from(
          `${process.env.MPESA_CONSUMER_KEY.trim()}:${process.env.MPESA_CONSUMER_SECRET.trim()}`
        ).toString('base64');

        const tokenRes = await fetch(`${mpesaBase}/oauth/v1/generate?grant_type=client_credentials`, {
          headers: { Authorization: `Basic ${basicAuth}` },
        });
        const tokenData = (await tokenRes.json()) as { access_token?: string };
        if (!tokenRes.ok || !tokenData.access_token) {
          res.status(502).json({ error: 'Could not authenticate with M-Pesa Daraja API.' });
          return;
        }

        const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);
        const shortcode = process.env.MPESA_SHORTCODE.trim();
        const passkey = process.env.MPESA_PASSKEY.trim();
        const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString('base64');
        const normalizedPhone = phone.replace(/^\+/, '').replace(/^0/, '254');

        const stkRes = await fetch(`${mpesaBase}/mpesa/stkpush/v1/processrequest`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${tokenData.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            BusinessShortCode: shortcode,
            Password: password,
            Timestamp: timestamp,
            TransactionType: 'CustomerPayBillOnline',
            Amount: Math.max(1, Math.round(localAmount)),
            PartyA: normalizedPhone,
            PartyB: shortcode,
            PhoneNumber: normalizedPhone,
            CallBackURL: process.env.MPESA_CALLBACK_URL?.trim() || `${process.env.APP_URL || ''}/api/payments/webhook`,
            AccountReference: reference,
            TransactionDesc: 'Terralink USD 10 Registration Fee',
          }),
        });
        const stkData = (await stkRes.json()) as { ResponseCode?: string; CustomerMessage?: string; CheckoutRequestID?: string; errorMessage?: string };
        if (stkRes.ok && stkData.ResponseCode === '0') {
          initiatedPayments.set(idempotencyKey || reference, record);
          res.json({
            status: 'stk_push_sent',
            message: stkData.CustomerMessage || 'Check your phone to enter your M-Pesa PIN.',
            checkoutRequestId: stkData.CheckoutRequestID,
            transaction: record,
          });
          return;
        }
        res.status(502).json({
          error: stkData.errorMessage || 'M-Pesa STK Push request could not be completed.',
          transaction: record,
        });
        return;
      }

      initiatedPayments.set(idempotencyKey || reference, record);
      res.status(202).json({
        status: 'provider_not_configured',
        message:
          provider === 'mpesa'
            ? 'Your pending USD 10 transaction reference has been recorded. Live M-Pesa STK Push requires MPESA_CONSUMER_KEY, MPESA_CONSUMER_SECRET, MPESA_SHORTCODE, and MPESA_PASSKEY in server secrets.'
            : 'Your pending USD 10 transaction reference has been recorded. Live card/mobile money checkout requires FLUTTERWAVE_SECRET_KEY in server secrets.',
        transaction: record,
      });
    } catch (error) {
      res.status(500).json({
        error: 'Failed to initiate USD 10 registration fee payment.',
        details: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  app.post('/api/payments/verify', async (req: Request, res: Response) => {
    const reference = safeString(req.body?.reference, 80);
    const providerTxId = safeString(req.body?.transactionId, 120);

    if (!isValidReference(reference)) {
      res.status(400).json({ error: 'Invalid transaction reference format.' });
      return;
    }

    const secretKey = process.env.FLUTTERWAVE_SECRET_KEY?.trim();
    if (!secretKey) {
      res.json({
        verified: false,
        status: 'pending',
        message:
          'Live payment verification is awaiting server payment credentials (FLUTTERWAVE_SECRET_KEY). Accounts are never activated from unverified browser responses.',
      });
      return;
    }

    try {
      const verifyUrl = providerTxId
        ? `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(providerTxId)}/verify`
        : `https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${encodeURIComponent(reference)}`;
      const verifyRes = await fetch(verifyUrl, {
        headers: { Authorization: `Bearer ${secretKey}` },
      });
      const verifyJson = (await verifyRes.json()) as {
        status?: string;
        data?: { status?: string; amount?: number; currency?: string; tx_ref?: string; id?: number };
      };
      const verified =
        verifyRes.ok &&
        verifyJson.status === 'success' &&
        verifyJson.data?.status === 'successful' &&
        verifyJson.data?.tx_ref === reference;

      if (!verified) {
        res.json({
          verified: false,
          status: verifyJson.data?.status === 'failed' ? 'failed' : 'pending',
          message: 'Payment has not yet been confirmed by the payment provider.',
        });
        return;
      }

      const receiptSignature = signReceipt(
        `${reference}|${verifyJson.data?.amount}|${verifyJson.data?.currency}|${verifyJson.data?.id}`
      );

      void sendTelegramMessage(
        [
          'PAYMENT CONFIRMED',
          'Terralink Careers',
          '',
          `Reference: ${reference}`,
          `Provider Tx ID: ${verifyJson.data?.id ?? 'N/A'}`,
          `Amount: ${verifyJson.data?.currency ?? ''} ${verifyJson.data?.amount ?? ''}`,
          `Confirmed At: ${new Date().toISOString()}`,
        ].join('\n')
      );

      res.json({
        verified: true,
        status: 'confirmed',
        providerTxId: String(verifyJson.data?.id ?? ''),
        amount: verifyJson.data?.amount,
        currency: verifyJson.data?.currency,
        receiptSignature,
      });
    } catch (error) {
      res.status(502).json({
        error: 'Unable to reach payment verification endpoint.',
        details: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  app.post('/api/payments/webhook', (req: Request, res: Response) => {
    const expectedHash = process.env.FLUTTERWAVE_WEBHOOK_HASH?.trim();
    const receivedHash = req.header('verif-hash') || '';
    if (!expectedHash) {
      res.status(503).json({ error: 'Webhook verification secret is not configured.' });
      return;
    }

    const expectedBuf = Buffer.from(expectedHash);
    const receivedBuf = Buffer.from(receivedHash);
    if (expectedBuf.length !== receivedBuf.length || !crypto.timingSafeEqual(expectedBuf, receivedBuf)) {
      res.status(401).json({ error: 'Invalid webhook signature.' });
      return;
    }

    const txRef = safeString(req.body?.data?.tx_ref, 80);
    const status = safeString(req.body?.data?.status, 30);
    if (txRef && initiatedPayments.has(txRef)) {
      const existing = initiatedPayments.get(txRef)!;
      existing.status = status === 'successful' ? 'confirmed' : 'failed';
      initiatedPayments.set(txRef, existing);
      if (status === 'successful') {
        void sendTelegramMessage(
          [
            'PAYMENT CONFIRMED (WEBHOOK)',
            'Terralink Careers',
            '',
            `Reference: ${txRef}`,
            `Country: ${existing.country}`,
            `Amount: ${existing.currency} ${existing.localAmount} (USD ${existing.usdAmount})`,
          ].join('\n')
        );
      }
    }

    res.status(200).json({ received: true });
  });

  // Telegram Bot API status (never exposes token or chat ID)
  app.get('/api/telegram/status', (_req: Request, res: Response) => {
    const configured = Boolean(process.env.TELEGRAM_BOT_TOKEN?.trim() && process.env.TELEGRAM_CHAT_ID?.trim());
    res.json({ configured });
  });

  // Unified Telegram notification endpoint (never sends passwords, auth tokens, or confidential documents)
  app.post('/api/telegram/notify', async (req: Request, res: Response) => {
    const eventType = safeString(req.body?.eventType, 50);
    const applicantId = safeString(req.body?.applicantId, 128);
    const privacyConsent = Boolean(req.body?.privacyConsent);

    const allowedEvents = [
      'registration',
      'profile_completed',
      'profile_updated',
      'cv_uploaded',
      'employer_registered',
      'company_verification_submitted',
      'job_submitted',
      'application_received',
      'payment_confirmed',
    ];

    if (!applicantId || !allowedEvents.includes(eventType)) {
      res.status(400).json({ sent: false, error: 'Invalid Telegram notification payload.' });
      return;
    }

    if (!privacyConsent) {
      res.status(400).json({ sent: false, error: 'Privacy consent is required before sending notifications.' });
      return;
    }

    const dedupeKey = safeString(req.body?.dedupeKey, 160) || `${eventType}:${applicantId}`;
    if (sentTelegramNotifications.has(dedupeKey)) {
      res.json({ sent: true, duplicatePrevented: true });
      return;
    }

    const appUrl = process.env.APP_URL?.trim() || `${req.protocol}://${req.get('host')}`;
    const fullName = sanitizeTelegramField(req.body?.fullName, 120);
    const companyName = sanitizeTelegramField(req.body?.companyName, 140);
    const country = sanitizeTelegramField(req.body?.country, 80);
    const phone = sanitizeTelegramField(req.body?.phone, 40);
    const email = sanitizeTelegramField(req.body?.email, 160);
    const website = sanitizeTelegramField(req.body?.website, 240);
    const registrationNumber = sanitizeTelegramField(req.body?.registrationNumber, 80);
    const businessLicenseNumber = sanitizeTelegramField(req.body?.businessLicenseNumber, 80);
    const jobTitle = sanitizeTelegramField(req.body?.jobTitle, 140);
    const preferredJob = sanitizeTelegramField(req.body?.preferredJob, 120);
    const education = sanitizeTelegramField(req.body?.education, 100);
    const experience = sanitizeTelegramField(req.body?.experience, 60);
    const qualifications = sanitizeTelegramField(req.body?.qualifications, 400);
    const profileStatus = sanitizeTelegramField(req.body?.profileStatus, 30);

    let messageText = '';

    if (eventType === 'company_verification_submitted') {
      const token = signOwnerToken('employer', applicantId);
      const reviewLink = `${appUrl}/verify?type=employer&id=${encodeURIComponent(applicantId)}&token=${encodeURIComponent(token)}`;
      verificationLedger.set(`employer:${applicantId}`, {
        type: 'employer',
        id: applicantId,
        title: `Verification: ${companyName}`,
        companyName,
        country,
        registrationNumber,
        businessLicenseNumber,
        contactName: fullName,
        email,
        phone,
        website,
        status: 'pending',
        submittedAt: new Date().toISOString(),
      });
      messageText = [
        'NEW COMPANY VERIFICATION REQUEST',
        `Company: ${companyName}`,
        `Country: ${country}`,
        `Registration Number: ${registrationNumber}`,
        `Contact Person: ${fullName}`,
        `Email: ${email}`,
        `Phone: ${phone}`,
        `Website: ${website}`,
        'Verification Status: PENDING',
        '',
        `Review Link: ${reviewLink}`,
      ].join('\n');
    } else if (eventType === 'job_submitted') {
      const jobId = safeString(req.body?.jobId, 128) || applicantId;
      const token = signOwnerToken('job', jobId);
      const reviewLink = `${appUrl}/verify?type=job&id=${encodeURIComponent(jobId)}&token=${encodeURIComponent(token)}`;
      verificationLedger.set(`job:${jobId}`, {
        type: 'job',
        id: jobId,
        title: jobTitle,
        companyName,
        country,
        contactName: fullName,
        email,
        status: 'pending',
        submittedAt: new Date().toISOString(),
      });
      messageText = [
        'NEW JOB VACANCY SUBMITTED',
        'Terralink Careers',
        '',
        `Job ID: ${jobId}`,
        `Title: ${jobTitle}`,
        `Company: ${companyName}`,
        `Destination: ${country}`,
        `Submitted By: ${fullName} (${email})`,
        'Status: PENDING REVIEW',
        '',
        `Review Link: ${reviewLink}`,
      ].join('\n');
    } else if (eventType === 'employer_registered') {
      messageText = [
        'NEW EMPLOYER ACCOUNT REGISTERED',
        'Terralink Careers',
        '',
        `Employer ID: ${applicantId}`,
        `Company: ${companyName}`,
        `Country: ${country}`,
        `Contact Person: ${fullName}`,
        `Email: ${email}`,
        `Phone: ${phone}`,
        'Verification Status: NOT SUBMITTED',
      ].join('\n');
    } else if (eventType === 'application_received') {
      messageText = [
        'NEW JOB APPLICATION RECEIVED',
        'Terralink Careers',
        '',
        `Applicant: ${fullName}`,
        `Country: ${country}`,
        `Email: ${email}`,
        `Role: ${jobTitle}`,
        `Company: ${companyName}`,
        `Date: ${new Date().toISOString().split('T')[0]}`,
      ].join('\n');
    } else if (eventType === 'payment_confirmed') {
      messageText = [
        'PAYMENT CONFIRMED',
        'Terralink Careers',
        '',
        `Applicant ID: ${applicantId}`,
        `Name: ${fullName}`,
        `Country: ${country}`,
        `Email: ${email}`,
      ].join('\n');
    } else {
      const heading =
        eventType === 'registration'
          ? 'NEW JOB SEEKER REGISTRATION'
          : eventType === 'profile_completed'
          ? 'JOB SEEKER PROFILE COMPLETED'
          : eventType === 'cv_uploaded'
          ? 'JOB SEEKER CV UPLOADED'
          : 'JOB SEEKER PROFILE UPDATED';
      messageText = [
        heading,
        'Terralink Careers',
        '',
        `Applicant ID: ${applicantId}`,
        `Full Name: ${fullName}`,
        `Country: ${country}`,
        `Phone Number: ${phone}`,
        `Email: ${email}`,
        `Preferred Job: ${preferredJob}`,
        `Education: ${education}`,
        `Experience: ${experience}`,
        `Qualifications: ${qualifications}`,
        `Date: ${new Date().toISOString().split('T')[0]}`,
        `Profile Status: ${profileStatus}`,
      ].join('\n');
    }

    const result = await sendTelegramMessage(messageText);
    if (result.sent) {
      sentTelegramNotifications.add(dedupeKey);
    }

    res.status(result.sent ? 200 : 202).json({
      sent: result.sent,
      reason: result.reason,
    });
  });

  // Protected private owner verification review endpoints (no public admin website)
  app.get('/api/owner/verify-preview', (req: Request, res: Response) => {
    const type = safeString(req.query.type, 20);
    const id = safeString(req.query.id, 128);
    const token = safeString(req.query.token, 80);

    if (!verifyOwnerToken(type, id, token)) {
      res.status(403).json({ error: 'Invalid or expired verification review link.' });
      return;
    }

    const item = verificationLedger.get(`${type}:${id}`) || null;
    res.json({
      valid: true,
      type,
      id,
      item,
      ownerKeyConfigured: Boolean(process.env.OWNER_ACCESS_KEY?.trim()),
    });
  });

  app.post('/api/owner/verify-decision', async (req: Request, res: Response) => {
    const type = safeString(req.body?.type, 20) as 'employer' | 'job';
    const id = safeString(req.body?.id, 128);
    const token = safeString(req.body?.token, 80);
    const passcode = safeString(req.body?.passcode, 120);
    const decision = safeString(req.body?.decision, 20);
    const reviewerNotes = safeString(req.body?.reviewerNotes, 600);

    const tokenValid = verifyOwnerToken(type, id, token);
    const keyValid = verifyOwnerPasscode(passcode);

    if (!tokenValid && !keyValid) {
      res.status(403).json({ error: 'Unauthorized verification action.' });
      return;
    }
    if (decision !== 'approved' && decision !== 'rejected') {
      res.status(400).json({ error: 'Decision must be approved or rejected.' });
      return;
    }

    const key = `${type}:${id}`;
    const existing = verificationLedger.get(key);
    if (existing) {
      existing.status = decision;
      existing.reviewerNotes = reviewerNotes;
      existing.decidedAt = new Date().toISOString();
      verificationLedger.set(key, existing);
    }

    void sendTelegramMessage(
      [
        `${type.toUpperCase()} VERIFICATION ${decision.toUpperCase()}`,
        `ID: ${id}`,
        existing ? `Name: ${existing.companyName} — ${existing.title}` : '',
        reviewerNotes ? `Notes: ${reviewerNotes}` : '',
        `Decided At: ${new Date().toISOString()}`,
      ]
        .filter(Boolean)
        .join('\n')
    );

    res.json({ ok: true, type, id, status: decision, reviewerNotes });
  });

  // Public hiring team job vacancy enquiry notification via Telegram
  app.post('/api/telegram/vacancy-enquiry', async (req: Request, res: Response) => {
    const companyName = sanitizeTelegramField(req.body?.companyName, 140);
    const contactName = sanitizeTelegramField(req.body?.contactName, 120);
    const email = sanitizeTelegramField(req.body?.email, 160);
    const phone = sanitizeTelegramField(req.body?.phone, 40);
    const destinationCountry = sanitizeTelegramField(req.body?.destinationCountry, 80);
    const roleTitle = sanitizeTelegramField(req.body?.roleTitle, 140);
    const vacancies = sanitizeTelegramField(req.body?.vacancies, 20);
    const notes = sanitizeTelegramField(req.body?.notes, 600);

    if (companyName === 'Not provided' || contactName === 'Not provided' || email === 'Not provided' || roleTitle === 'Not provided') {
      res.status(400).json({ error: 'Please complete company name, contact name, email, and role title.' });
      return;
    }

    const reference = `ENQ-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const text = [
      'NEW EMPLOYER VACANCY ENQUIRY',
      'Terralink Careers',
      '',
      `Reference: ${reference}`,
      `Company: ${companyName}`,
      `Contact: ${contactName}`,
      `Email: ${email}`,
      `Phone: ${phone}`,
      `Destination: ${destinationCountry}`,
      `Role Title: ${roleTitle}`,
      `Vacancies: ${vacancies}`,
      `Details: ${notes}`,
    ].join('\n');

    const result = await sendTelegramMessage(text);
    res.status(200).json({
      ok: true,
      telegramSent: result.sent,
      reference,
    });
  });

  // Frontend serving
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Terralink Careers server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
