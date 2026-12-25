import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { registerAuthAndDbRoutes } from './server/authDb.ts';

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
  Egypt: 'EGP',
  Morocco: 'MAD',
  Botswana: 'BWP',
  'United Kingdom': 'GBP',
  Canada: 'CAD',
  'United States': 'USD',
  Germany: 'EUR',
  Australia: 'AUD',
  'New Zealand': 'NZD',
  Ireland: 'EUR',
  Netherlands: 'EUR',
  France: 'EUR',
  Sweden: 'SEK',
  Switzerland: 'CHF',
  'United Arab Emirates': 'AED',
  UAE: 'AED',
  Qatar: 'QAR',
  'Saudi Arabia': 'SAR',
  Kuwait: 'KWD',
  Singapore: 'SGD',
  India: 'INR',
  Japan: 'JPY',
};

const ZERO_DECIMAL_CURRENCIES = new Set(['UGX', 'TZS', 'RWF', 'JPY', 'XAF', 'XOF']);
const THREE_DECIMAL_CURRENCIES = new Set(['KWD', 'BHD', 'OMR']);

const BASELINE_FALLBACK_RATES: Record<string, number> = {
  USD: 1,
  KES: 129.5,
  UGX: 3680,
  TZS: 2620,
  NGN: 1580,
  GHS: 15.2,
  ZAR: 18.2,
  ETB: 125.0,
  RWF: 1380,
  ZMW: 27.5,
  XAF: 605,
  XOF: 605,
  EGP: 49.5,
  MAD: 10.0,
  BWP: 13.7,
  GBP: 0.79,
  EUR: 0.92,
  CAD: 1.39,
  AUD: 1.53,
  NZD: 1.68,
  AED: 3.6725,
  SAR: 3.75,
  QAR: 3.64,
  KWD: 0.307,
  CHF: 0.88,
  SEK: 10.6,
  SGD: 1.34,
  INR: 84.5,
  JPY: 153,
};

function currencyDecimals(code: string): number {
  const upper = code.toUpperCase();
  if (ZERO_DECIMAL_CURRENCIES.has(upper)) return 0;
  if (THREE_DECIMAL_CURRENCIES.has(upper)) return 3;
  return 2;
}

const RATES_CACHE_FILE = path.resolve(__dirname, 'data', 'exchange-rates-cache.json');
const RATES_FALLBACK_FILE = path.resolve(__dirname, 'data', 'exchange-rates-fallback.json');

interface RatesCache {
  fetchedAt: number;
  timeLastUpdateUtc: string;
  provider: string;
  source: 'live' | 'cached' | 'fallback';
  rates: Record<string, number>;
}

let ratesCache: RatesCache | null = null;
const RATES_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
const RATES_REFRESH_INTERVAL_MS = 6 * 60 * 60 * 1000; // 6 hours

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
    checkoutRequestId?: string;
    providerTxId?: string;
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
  sponsorshipStatus: 'confirmed' | 'subject_to_eligibility' | 'unconfirmed';
  eligibleNationalities?: string;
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

interface ExternalSourceStatusDTO {
  name: string;
  ok: boolean;
  count: number;
  note?: string;
  requiresKey?: boolean;
}

interface ExternalFeedCache {
  fetchedAt: number;
  syncDurationMs: number;
  jobs: ExternalJobDTO[];
  companies: ExternalCompanyDTO[];
  sources: ExternalSourceStatusDTO[];
  lastVerifiedAt: string;
  totalVisaSponsored: number;
  totalCountries: number;
  categoryCounts: Record<string, number>;
  countryCounts: Record<string, number>;
}

let externalCache: ExternalFeedCache | null = null;
let syncInFlight: Promise<ExternalFeedCache> | null = null;
let lastManualSyncAt = 0;
const EXTERNAL_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const MANUAL_SYNC_COOLDOWN_MS = 60 * 1000; // 1 minute cooldown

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

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_m, code) => {
      const n = Number(code);
      return Number.isFinite(n) && n >= 32 && n <= 126 ? String.fromCharCode(n) : ' ';
    });
}

function stripHtml(html: unknown, maxLen = 1800): string {
  if (typeof html !== 'string') return '';
  // Decode twice to handle double-escaped HTML returned by some feeds (e.g., Arbeitnow)
  const decoded = decodeHtmlEntities(decodeHtmlEntities(html));
  return decoded
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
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

function detectExplicitVisaSponsorship(text: string, fromVisaEndpoint = false): boolean {
  if (fromVisaEndpoint) return true;
  if (!text) return false;
  const hasNegation = /\b(no|not|without|unable to|cannot|can't|does not|do not|won't|will not)\b[^.]{0,35}\b(visa|sponsor|work permit|relocation)/i.test(text);
  if (hasNegation && !/\bvisa sponsorship (is |may be )?(available|provided|offered)\b/i.test(text)) {
    return false;
  }
  return /\b(visa sponsorship|sponsor(?:s|ing)?\s+(?:a\s+|your\s+|work\s+)?(?:visa|work permit)|skilled worker visa|certificate of sponsorship|employer[- ]sponsored|h-?1b sponsor|work permit sponsorship|relocation(?:\s+and\s+visa)?\s+(?:package|support|assistance)\s+(?:provided|available|offered)|foreign worker recruitment)\b/i.test(text);
}

function detectEligibleNationalities(text: string): string | undefined {
  if (!text) return undefined;
  const m = text.match(/\b(international applicants welcome|open to (?:all|international) (?:nationalities|candidates|applicants)|eu\/eea (?:citizens|work authorization)|uk right to work|us work authorization)\b/i);
  return m ? m[0].slice(0, 120) : undefined;
}

function isFutureOrOpenDeadline(raw: string | undefined, todayIso: string): boolean {
  if (!raw) return true;
  const iso = raw.slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    return iso >= todayIso;
  }
  return true;
}

function inferCategory(title: string, tags: string[] = []): string {
  const text = `${title} ${tags.join(' ')}`.toLowerCase();
  if (/(medical lab|laboratory technician|lab scientist|patholog)/.test(text)) return 'Medical Laboratory';
  if (/(nurse|nursing|caregiv|care worker|elderly|home care|support worker|carer|hca)/.test(text)) return 'Nursing and Caregiving';
  if (/(doctor|physician|health|medical|clinical|pharmac|therap|dentist|midwi)/.test(text)) return 'Healthcare and Medical';
  if (/(artificial intelligence|\bai\b|machine learning|\bml\b|llm|deep learning|data scientist|nlp)/.test(text)) return 'Artificial Intelligence';
  if (/(cyber|infosec|security engineer|penetration|soc analyst|appsec|devsecops)/.test(text)) return 'Cybersecurity';
  if (/(software|developer|frontend|backend|full[\s-]?stack|devops|mobile engineer|ios|android|cloud engineer|sre)/.test(text)) return 'Software Development';
  if (/(oil and gas|petroleum|drilling|offshore|refinery|pipeline)/.test(text)) return 'Oil and Gas';
  if (/(hotel|resort|restaurant|chef|cook|kitchen|barista|waiter|waitress|housekeep|front desk|concierge)/.test(text)) return 'Hotels and Restaurants';
  if (/(hospitality|tourism|travel|flight|airline|aviation|guest)/.test(text)) return 'Hospitality and Tourism';
  if (/(driver|hgv|truck|courier|chauffeur|delivery driver|van driver)/.test(text)) return 'Driving';
  if (/(warehouse|factory|picker|packer|forklift|fulfillment|fulfilment)/.test(text)) return 'Warehouse and Factory';
  if (/(logistic|freight|supply chain|shipping|dispatcher|fleet)/.test(text)) return 'Transport and Logistics';
  if (/(construct|mason|scaffolder|civil site|roofer|carpenter)/.test(text)) return 'Construction';
  if (/(plumber|plumbing|electrician|welder|hvac|mechanic|technician|fitter|maintenance|millwright|machinist)/.test(text)) return 'Skilled Trades';
  if (/(manufactur|assembl|machine operator|production line|plant operator)/.test(text)) return 'Manufacturing';
  if (/(farm|agri|harvest|horticult|livestock|agronom)/.test(text)) return 'Agriculture';
  if (/(domestic|housemaid|nanny|au pair|care at home)/.test(text)) return 'Domestic and Home Care';
  if (/(clean|janitor|cleaner|porter|general labou?r|helper)/.test(text)) return 'Cleaning and General Labour';
  if (/(security guard|security officer|patrol|bouncer|loss prevention|cctv)/.test(text)) return 'Security';
  if (/(teacher|tutor|lecturer|instructor|education|curriculum|trainer|professor)/.test(text)) return 'Education';
  if (/(finance|accountant|accounting|audit|payroll|bookkeep|billing|treasury|tax|controller|cfo)/.test(text)) return 'Finance and Accounting';
  if (/(customer support|customer service|client success|helpdesk|call center|support specialist|rider support)/.test(text)) return 'Customer Service';
  if (/(sales|marketing|growth|seo|account executive|bdr|sdr|business dev|partnerships|brand|content)/.test(text)) return 'Sales and Marketing';
  if (/(admin|assistant|office manager|receptionist|coordinator|executive assistant|hr|recruiter|people ops|talent)/.test(text)) return 'Administration';
  if (/(engineer|mechanical|civil|electrical|structural|industrial|robotics|hardware)/.test(text)) return 'Engineering';
  return 'Information Technology';
}

function inferIndustry(category: string): string {
  if (['Healthcare and Medical', 'Nursing and Caregiving', 'Medical Laboratory'].includes(category)) return 'Healthcare';
  if (['Hospitality and Tourism', 'Hotels and Restaurants'].includes(category)) return 'Hospitality & Tourism';
  if (['Transport and Logistics', 'Driving', 'Warehouse and Factory'].includes(category)) return 'Transport & Logistics';
  if (['Construction', 'Skilled Trades'].includes(category)) return 'Construction & Trades';
  if (category === 'Agriculture') return 'Agriculture & Agribusiness';
  if (category === 'Manufacturing') return 'Manufacturing';
  if (category === 'Oil and Gas') return 'Oil & Gas';
  if (category === 'Engineering') return 'Energy & Engineering';
  if (category === 'Finance and Accounting') return 'Financial Services';
  if (category === 'Education') return 'Education & Training';
  if (['Customer Service', 'Sales and Marketing'].includes(category)) return 'Retail & Customer Service';
  if (['Security', 'Cleaning and General Labour', 'Domestic and Home Care'].includes(category)) return 'Security & Facilities';
  if (category === 'Administration') return 'Administration & Operations';
  return 'Technology';
}

function inferEmploymentType(title: string, rawType = '', tags: string[] = []): string {
  const combined = `${title} ${rawType} ${tags.join(' ')}`.toLowerCase();
  if (/(intern|internship|werkstudent|praktikum|praktikant)/.test(combined)) return 'Internship';
  if (/(apprentice|ausbildung|duales studium)/.test(combined)) return 'Apprenticeship';
  if (/(graduate|trainee|junior program|new grad)/.test(combined)) return 'Graduate Trainee';
  if (/(seasonal)/.test(combined)) return 'Seasonal';
  if (/(part[\s-]?time|teilzeit)/.test(combined)) return 'Part-time';
  if (/(casual)/.test(combined)) return 'Casual';
  if (/(temp|temporary)/.test(combined)) return 'Temporary';
  if (/(contract|freelance|consultant)/.test(combined)) return 'Contract';
  if (/(remote)/.test(rawType.toLowerCase())) return 'Remote';
  return 'Full-time';
}

function inferCountry(location: string, fallback = 'Remote / Worldwide'): string {
  const loc = location.toLowerCase();
  if (!loc || loc === 'worldwide' || loc === 'anywhere' || loc === 'global' || loc === 'anywhere in the world') {
    return 'Remote / Worldwide';
  }
  const pairs: [string, string][] = [
    // Africa
    ['kenya', 'Kenya'], ['nairobi', 'Kenya'], ['mombasa', 'Kenya'],
    ['nigeria', 'Nigeria'], ['lagos', 'Nigeria'], ['abuja', 'Nigeria'],
    ['ghana', 'Ghana'], ['accra', 'Ghana'],
    ['uganda', 'Uganda'], ['kampala', 'Uganda'],
    ['tanzania', 'Tanzania'], ['dar es salaam', 'Tanzania'],
    ['south africa', 'South Africa'], ['cape town', 'South Africa'], ['johannesburg', 'South Africa'], ['durban', 'South Africa'],
    ['rwanda', 'Rwanda'], ['kigali', 'Rwanda'],
    ['ethiopia', 'Ethiopia'], ['addis ababa', 'Ethiopia'],
    ['botswana', 'Botswana'], ['gaborone', 'Botswana'],
    ['zambia', 'Zambia'], ['lusaka', 'Zambia'],
    ['zimbabwe', 'Zimbabwe'], ['harare', 'Zimbabwe'],
    ['egypt', 'Egypt'], ['cairo', 'Egypt'],
    ['morocco', 'Morocco'], ['casablanca', 'Morocco'], ['rabat', 'Morocco'],
    // Middle East
    ['united arab emirates', 'United Arab Emirates'], ['uae', 'United Arab Emirates'], ['dubai', 'United Arab Emirates'], ['abu dhabi', 'United Arab Emirates'],
    ['saudi arabia', 'Saudi Arabia'], ['saudi', 'Saudi Arabia'], ['riyadh', 'Saudi Arabia'], ['jeddah', 'Saudi Arabia'],
    ['qatar', 'Qatar'], ['doha', 'Qatar'],
    ['kuwait', 'Kuwait'],
    ['bahrain', 'Bahrain'], ['manama', 'Bahrain'],
    ['oman', 'Oman'], ['muscat', 'Oman'],
    // Europe
    ['united kingdom', 'United Kingdom'], ['uk', 'United Kingdom'], ['england', 'United Kingdom'], ['scotland', 'United Kingdom'], ['london', 'United Kingdom'], ['manchester', 'United Kingdom'], ['edinburgh', 'United Kingdom'], ['bristol', 'United Kingdom'],
    ['germany', 'Germany'], ['deutschland', 'Germany'], ['berlin', 'Germany'], ['munich', 'Germany'], ['münchen', 'Germany'], ['hamburg', 'Germany'], ['frankfurt', 'Germany'], ['cologne', 'Germany'], ['köln', 'Germany'], ['stuttgart', 'Germany'], ['düsseldorf', 'Germany'],
    ['netherlands', 'Netherlands'], ['amsterdam', 'Netherlands'], ['rotterdam', 'Netherlands'], ['utrecht', 'Netherlands'],
    ['ireland', 'Ireland'], ['dublin', 'Ireland'], ['cork', 'Ireland'],
    ['france', 'France'], ['paris', 'France'], ['lyon', 'France'], ['marseille', 'France'],
    ['sweden', 'Sweden'], ['stockholm', 'Sweden'], ['gothenburg', 'Sweden'],
    ['norway', 'Norway'], ['oslo', 'Norway'],
    ['denmark', 'Denmark'], ['copenhagen', 'Denmark'],
    ['finland', 'Finland'], ['helsinki', 'Finland'],
    ['switzerland', 'Switzerland'], ['zurich', 'Switzerland'], ['zürich', 'Switzerland'], ['geneva', 'Switzerland'],
    ['belgium', 'Belgium'], ['brussels', 'Belgium'], ['antwerp', 'Belgium'],
    ['poland', 'Poland'], ['warsaw', 'Poland'], ['krakow', 'Poland'],
    ['portugal', 'Portugal'], ['lisbon', 'Portugal'], ['porto', 'Portugal'],
    // North America
    ['united states', 'United States'], ['usa', 'United States'], ['u.s.', 'United States'], ['new york', 'United States'], ['san francisco', 'United States'], ['seattle', 'United States'], ['austin', 'United States'], ['chicago', 'United States'], ['boston', 'United States'], ['los angeles', 'United States'], ['miami', 'United States'], ['denver', 'United States'], ['atlanta', 'United States'],
    ['canada', 'Canada'], ['toronto', 'Canada'], ['vancouver', 'Canada'], ['calgary', 'Canada'], ['montreal', 'Canada'], ['ottawa', 'Canada'],
    // Asia & Pacific
    ['australia', 'Australia'], ['sydney', 'Australia'], ['melbourne', 'Australia'], ['brisbane', 'Australia'], ['perth', 'Australia'],
    ['new zealand', 'New Zealand'], ['auckland', 'New Zealand'], ['wellington', 'New Zealand'],
    ['singapore', 'Singapore'],
    ['japan', 'Japan'], ['tokyo', 'Japan'], ['osaka', 'Japan'],
    ['south korea', 'South Korea'], ['korea', 'South Korea'], ['seoul', 'South Korea'],
    ['malaysia', 'Malaysia'], ['kuala lumpur', 'Malaysia'],
  ];
  for (const [needle, country] of pairs) {
    if (needle.length <= 3) {
      if (new RegExp(`\\b${needle}\\b`, 'i').test(loc)) return country;
    } else if (loc.includes(needle)) {
      return country;
    }
  }
  if (/emea|europe/i.test(loc)) return 'United Kingdom';
  if (/americas|north america/i.test(loc)) return 'United States';
  if (/apac/i.test(loc)) return 'Singapore';
  if (/africa/i.test(loc)) return 'Kenya';
  return fallback;
}

function inferExperience(title: string, tags: string[] = []): string {
  const text = `${title} ${tags.join(' ')}`.toLowerCase();
  if (/(director|vp|head of|principal|staff|lead|senior|sr\.|manager)/.test(text)) return 'Senior / Lead';
  if (/(intern|trainee|apprentice|graduate|entry|junior|jr\.|assistant|helper|no experience)/.test(text)) return 'Entry Level (0–1 yr)';
  return '1–3 years';
}

function inferImageKey(category: string): string {
  if (['Healthcare and Medical', 'Nursing and Caregiving', 'Medical Laboratory'].includes(category)) return 'healthcare';
  if (['Hospitality and Tourism', 'Hotels and Restaurants'].includes(category)) return 'hospitality';
  if (['Transport and Logistics', 'Driving', 'Warehouse and Factory', 'Construction', 'Skilled Trades', 'Manufacturing', 'Oil and Gas'].includes(category)) return 'logistics';
  return 'technology';
}

const TINT_KEYS: ('lavender' | 'periwinkle' | 'stone' | 'sage')[] = ['lavender', 'periwinkle', 'stone', 'sage'];

async function fetchJsonWithTimeout(url: string, timeoutMs = 12000, headers?: Record<string, string>): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'TerralinkCareers/1.0 (+https://terralinkcareers.com)',
        ...(headers || {}),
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

async function fetchTextWithTimeout(url: string, timeoutMs = 12000): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/rss+xml, application/xml, text/xml',
        'User-Agent': 'TerralinkCareers/1.0 (+https://terralinkcareers.com)',
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

function extractXmlTag(block: string, tag: string): string {
  const cdataRe = new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>`, 'i');
  const cm = block.match(cdataRe);
  if (cm) return cm[1].trim();
  const plainRe = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const pm = block.match(plainRe);
  return pm ? pm[1].trim() : '';
}

function inferSalaryFromRange(min?: number, max?: number, currency = 'USD', period = 'yr'): string {
  const hasMin = typeof min === 'number' && Number.isFinite(min) && min > 0;
  const hasMax = typeof max === 'number' && Number.isFinite(max) && max > 0;
  if (!hasMin && !hasMax) return 'See official listing';
  const sym = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : currency === 'CAD' ? 'CAD $' : currency === 'AUD' ? 'AUD $' : '$';
  if (hasMin && hasMax) return `${sym}${Math.round(min!).toLocaleString()} – ${sym}${Math.round(max!).toLocaleString()} / ${period}`;
  if (hasMin) return `${sym}${Math.round(min!).toLocaleString()}+ / ${period}`;
  return `Up to ${sym}${Math.round(max!).toLocaleString()} / ${period}`;
}

async function runExternalSync(): Promise<ExternalFeedCache> {
  const startedAt = Date.now();
  const nowIso = new Date().toISOString().split('T')[0];
  const rawJobs: ExternalJobDTO[] = [];
  const sources: ExternalSourceStatusDTO[] = [];

  const pushSourceJobs = (name: string, list: ExternalJobDTO[], note?: string) => {
    rawJobs.push(...list);
    sources.push({ name, ok: list.length > 0, count: list.length, note });
  };

  // Source 1: Arbeitnow API (pages 1 & 2 + confirmed visa sponsorship feed)
  const arbeitnowTask = (async () => {
    const out: ExternalJobDTO[] = [];
    const pages = [
      { url: 'https://www.arbeitnow.com/api/job-board-api?visa_sponsorship=true', visaFlag: true },
      { url: 'https://www.arbeitnow.com/api/job-board-api?page=1', visaFlag: false },
      { url: 'https://www.arbeitnow.com/api/job-board-api?page=2', visaFlag: false },
    ];
    let okAny = false;
    let lastErr = '';
    for (const pg of pages) {
      try {
        const payload = (await fetchJsonWithTimeout(pg.url, 15000)) as {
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
        okAny = true;
        const rows = Array.isArray(payload.data) ? payload.data : [];
        for (let i = 0; i < rows.length; i++) {
          const item = rows[i];
          const url = sanitizeExternalUrl(item.url);
          if (!url || !item.title || !item.company_name) continue;
          const tags = Array.isArray(item.tags) ? item.tags : [];
          const jobTypes = Array.isArray(item.job_types) ? item.job_types : [];
          const category = inferCategory(item.title, tags);
          const location = safeString(item.location, 100) || (item.remote ? 'Remote' : 'Germany');
          const publishedAt = item.created_at
            ? new Date(item.created_at * 1000).toISOString().split('T')[0]
            : nowIso;
          const desc = stripHtml(item.description, 1600);
          const visa = detectExplicitVisaSponsorship(`${item.title} ${desc}`, pg.visaFlag);
          out.push({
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
            experienceLevel: inferExperience(item.title, tags),
            shortDescription: desc.slice(0, 200) || `Open role at ${item.company_name}. Apply via the official listing.`,
            description: desc || `Published via Arbeitnow for ${item.company_name}.`,
            deadline: 'Open until filled',
            visaSponsorship: visa,
            sponsorshipStatus: visa ? 'confirmed' : 'unconfirmed',
            eligibleNationalities: detectEligibleNationalities(desc),
            relocationAssistance: /\brelocat/i.test(desc),
            verifiedEmployer: false,
            isSample: false,
            isExternal: true,
            sourceName: 'Arbeitnow',
            sourceUrl: url,
            publishedAt,
            lastVerifiedAt: nowIso,
            featured: pg.visaFlag && i < 6,
            approvalStatus: 'approved',
            tintKey: TINT_KEYS[out.length % TINT_KEYS.length],
            imageKey: inferImageKey(category),
          });
        }
      } catch (err) {
        lastErr = err instanceof Error ? err.message : 'Unavailable';
      }
    }
    if (okAny) pushSourceJobs('Arbeitnow', out, out.length ? 'Includes visa-sponsored feed' : lastErr);
    else sources.push({ name: 'Arbeitnow', ok: false, count: 0, note: lastErr || 'Unavailable' });
  })();

  // Source 2: RemoteOK public JSON feed (all active jobs)
  const remoteOkTask = (async () => {
    try {
      const payload = await fetchJsonWithTimeout('https://remoteok.com/api');
      const rows = Array.isArray(payload) ? payload.slice(1) : [];
      const out: ExternalJobDTO[] = [];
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
        const desc = stripHtml(item.description, 1600);
        const visa = detectExplicitVisaSponsorship(`${item.position} ${desc}`);
        out.push({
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
          salaryMin: typeof item.salary_min === 'number' && item.salary_min > 0 ? item.salary_min : undefined,
          salaryMax: typeof item.salary_max === 'number' && item.salary_max > 0 ? item.salary_max : undefined,
          salaryLabel: inferSalaryFromRange(item.salary_min, item.salary_max, 'USD'),
          currency: 'USD',
          employmentType: inferEmploymentType(item.position, 'remote', tags),
          vacancies: 1,
          experienceLevel: inferExperience(item.position, tags),
          shortDescription: desc.slice(0, 200) || `Remote role at ${item.company}.`,
          description: desc || `Published via RemoteOK for ${item.company}.`,
          deadline: 'Open until filled',
          visaSponsorship: visa,
          sponsorshipStatus: visa ? 'confirmed' : 'unconfirmed',
          eligibleNationalities: detectEligibleNationalities(desc),
          relocationAssistance: /\brelocat/i.test(desc),
          verifiedEmployer: false,
          isSample: false,
          isExternal: true,
          sourceName: 'RemoteOK',
          sourceUrl: url,
          publishedAt: item.date ? item.date.slice(0, 10) : nowIso,
          lastVerifiedAt: nowIso,
          featured: false,
          approvalStatus: 'approved',
          tintKey: TINT_KEYS[out.length % TINT_KEYS.length],
          imageKey: inferImageKey(category),
        });
      }
      pushSourceJobs('RemoteOK', out);
    } catch (err) {
      sources.push({ name: 'RemoteOK', ok: false, count: 0, note: err instanceof Error ? err.message : 'Unavailable' });
    }
  })();

  // Source 3: Jobicy public API (100 active remote jobs with logos & expiry dates)
  const jobicyTask = (async () => {
    try {
      const payload = (await fetchJsonWithTimeout('https://jobicy.com/api/v2/remote-jobs?count=100')) as {
        jobs?: {
          id?: number;
          url?: string;
          jobTitle?: string;
          companyName?: string;
          companyLogo?: string;
          jobIndustry?: string[];
          jobType?: string[];
          jobGeo?: string;
          jobLevel?: string;
          jobExcerpt?: string;
          jobDescription?: string;
          pubDate?: string;
          expiryDate?: string;
          salaryMin?: number;
          salaryMax?: number;
          salaryCurrency?: string;
        }[];
      };
      const rows = Array.isArray(payload.jobs) ? payload.jobs : [];
      const out: ExternalJobDTO[] = [];
      for (const item of rows) {
        const url = sanitizeExternalUrl(item.url);
        if (!url || !item.jobTitle || !item.companyName) continue;
        if (!isFutureOrOpenDeadline(item.expiryDate, nowIso)) continue;
        const tags = Array.isArray(item.jobIndustry) ? item.jobIndustry : [];
        const category = inferCategory(item.jobTitle, tags);
        const location = safeString(item.jobGeo, 100) || 'Worldwide (Remote)';
        const desc = stripHtml(item.jobDescription || item.jobExcerpt, 1600);
        const visa = detectExplicitVisaSponsorship(`${item.jobTitle} ${desc}`);
        const curr = safeString(item.salaryCurrency, 10) || 'USD';
        out.push({
          id: `ext-jbc-${item.id || crypto.createHash('sha1').update(url).digest('hex').slice(0, 10)}`,
          employerId: 'external-jobicy',
          title: stripHtml(item.jobTitle, 140),
          companyName: safeString(item.companyName, 140),
          companyLogo: sanitizeExternalUrl(item.companyLogo) || undefined,
          destinationCountry: inferCountry(location, 'Remote / Worldwide'),
          location,
          city: 'Remote',
          category,
          industry: inferIndustry(category),
          workMode: 'remote',
          salaryMin: item.salaryMin,
          salaryMax: item.salaryMax,
          salaryLabel: inferSalaryFromRange(item.salaryMin, item.salaryMax, curr),
          currency: curr,
          employmentType: inferEmploymentType(item.jobTitle, (item.jobType || []).join(' '), tags),
          vacancies: 1,
          experienceLevel: safeString(item.jobLevel, 60) || inferExperience(item.jobTitle, tags),
          shortDescription: stripHtml(item.jobExcerpt, 200) || desc.slice(0, 200),
          description: desc || `Published via Jobicy for ${item.companyName}.`,
          deadline: item.expiryDate ? item.expiryDate.slice(0, 10) : 'Open until filled',
          visaSponsorship: visa,
          sponsorshipStatus: visa ? 'confirmed' : 'unconfirmed',
          eligibleNationalities: detectEligibleNationalities(desc),
          relocationAssistance: /\brelocat/i.test(desc),
          verifiedEmployer: false,
          isSample: false,
          isExternal: true,
          sourceName: 'Jobicy',
          sourceUrl: url,
          publishedAt: item.pubDate ? item.pubDate.slice(0, 10) : nowIso,
          lastVerifiedAt: nowIso,
          featured: out.length < 4,
          approvalStatus: 'approved',
          tintKey: TINT_KEYS[out.length % TINT_KEYS.length],
          imageKey: inferImageKey(category),
        });
      }
      pushSourceJobs('Jobicy', out);
    } catch (err) {
      sources.push({ name: 'Jobicy', ok: false, count: 0, note: err instanceof Error ? err.message : 'Unavailable' });
    }
  })();

  // Source 4: Remotive public remote jobs API
  const remotiveTask = (async () => {
    try {
      const payload = (await fetchJsonWithTimeout('https://remotive.com/api/remote-jobs?limit=100')) as {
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
      const rows = Array.isArray(payload.jobs) ? payload.jobs : [];
      const out: ExternalJobDTO[] = [];
      for (const item of rows) {
        const url = sanitizeExternalUrl(item.url);
        if (!url || !item.title || !item.company_name) continue;
        const tags = Array.isArray(item.tags) ? item.tags : [];
        const category = inferCategory(item.title, [...tags, item.category || '']);
        const location = safeString(item.candidate_required_location, 100) || 'Worldwide (Remote)';
        const desc = stripHtml(item.description, 1600);
        const visa = detectExplicitVisaSponsorship(`${item.title} ${desc}`);
        out.push({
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
          experienceLevel: inferExperience(item.title, tags),
          shortDescription: desc.slice(0, 200) || `Remote opportunity at ${item.company_name}.`,
          description: desc || `Published via Remotive for ${item.company_name}.`,
          deadline: 'Open until filled',
          visaSponsorship: visa,
          sponsorshipStatus: visa ? 'confirmed' : 'unconfirmed',
          eligibleNationalities: detectEligibleNationalities(desc),
          relocationAssistance: /\brelocat/i.test(desc),
          verifiedEmployer: false,
          isSample: false,
          isExternal: true,
          sourceName: 'Remotive',
          sourceUrl: url,
          publishedAt: item.publication_date ? item.publication_date.slice(0, 10) : nowIso,
          lastVerifiedAt: nowIso,
          featured: false,
          approvalStatus: 'approved',
          tintKey: TINT_KEYS[out.length % TINT_KEYS.length],
          imageKey: inferImageKey(category),
        });
      }
      pushSourceJobs('Remotive', out);
    } catch (err) {
      sources.push({ name: 'Remotive', ok: false, count: 0, note: err instanceof Error ? err.message : 'Unavailable' });
    }
  })();

  // Source 5: Himalayas public API (5 pages x 20 = 100 active jobs with logos & salaries)
  const himalayasTask = (async () => {
    const out: ExternalJobDTO[] = [];
    let okAny = false;
    let lastErr = '';
    for (const offset of [0, 20, 40, 60, 80]) {
      try {
        const payload = (await fetchJsonWithTimeout(`https://himalayas.app/jobs/api?limit=20&offset=${offset}`)) as {
          jobs?: {
            title?: string;
            excerpt?: string;
            description?: string;
            companyName?: string;
            companyLogo?: string;
            employmentType?: string;
            minSalary?: number;
            maxSalary?: number;
            salaryPeriod?: string;
            seniority?: string[];
            currency?: string;
            locationRestrictions?: string[];
            categories?: string[];
            pubDate?: number;
            expiryDate?: number;
            applicationLink?: string;
            guid?: string;
          }[];
        };
        okAny = true;
        const rows = Array.isArray(payload.jobs) ? payload.jobs : [];
        for (const item of rows) {
          const url = sanitizeExternalUrl(item.applicationLink || item.guid);
          if (!url || !item.title || !item.companyName) continue;
          const expiryIso = item.expiryDate ? new Date(item.expiryDate * 1000).toISOString().slice(0, 10) : undefined;
          if (!isFutureOrOpenDeadline(expiryIso, nowIso)) continue;
          const cats = Array.isArray(item.categories) ? item.categories : [];
          const category = inferCategory(item.title, cats);
          const locs = Array.isArray(item.locationRestrictions) && item.locationRestrictions.length > 0
            ? item.locationRestrictions.join(', ')
            : 'Worldwide (Remote)';
          const desc = stripHtml(item.description || item.excerpt, 1600);
          const visa = detectExplicitVisaSponsorship(`${item.title} ${desc}`);
          const curr = safeString(item.currency, 10) || 'USD';
          const period = (item.salaryPeriod || 'yr').toLowerCase().includes('hour') ? 'hr' : 'yr';
          out.push({
            id: `ext-him-${crypto.createHash('sha1').update(url).digest('hex').slice(0, 12)}`,
            employerId: 'external-himalayas',
            title: safeString(item.title, 140),
            companyName: safeString(item.companyName, 140),
            companyLogo: sanitizeExternalUrl(item.companyLogo) || undefined,
            destinationCountry: inferCountry(locs, 'Remote / Worldwide'),
            location: safeString(locs, 110),
            city: 'Remote',
            category,
            industry: inferIndustry(category),
            workMode: 'remote',
            salaryMin: typeof item.minSalary === 'number' && item.minSalary > 0 ? item.minSalary : undefined,
            salaryMax: typeof item.maxSalary === 'number' && item.maxSalary > 0 ? item.maxSalary : undefined,
            salaryLabel: inferSalaryFromRange(item.minSalary, item.maxSalary, curr, period),
            currency: curr,
            employmentType: inferEmploymentType(item.title, item.employmentType || '', cats),
            vacancies: 1,
            experienceLevel: (item.seniority && item.seniority[0]) || inferExperience(item.title, cats),
            shortDescription: stripHtml(item.excerpt, 200) || desc.slice(0, 200),
            description: desc || `Published via Himalayas for ${item.companyName}.`,
            deadline: expiryIso || 'Open until filled',
            visaSponsorship: visa,
            sponsorshipStatus: visa ? 'confirmed' : 'unconfirmed',
            eligibleNationalities: detectEligibleNationalities(desc),
            relocationAssistance: /\brelocat/i.test(desc),
            verifiedEmployer: false,
            isSample: false,
            isExternal: true,
            sourceName: 'Himalayas',
            sourceUrl: url,
            publishedAt: item.pubDate ? new Date(item.pubDate * 1000).toISOString().slice(0, 10) : nowIso,
            lastVerifiedAt: nowIso,
            featured: false,
            approvalStatus: 'approved',
            tintKey: TINT_KEYS[out.length % TINT_KEYS.length],
            imageKey: inferImageKey(category),
          });
        }
      } catch (err) {
        lastErr = err instanceof Error ? err.message : 'Unavailable';
      }
    }
    if (okAny) pushSourceJobs('Himalayas', out);
    else sources.push({ name: 'Himalayas', ok: false, count: 0, note: lastErr || 'Unavailable' });
  })();

  // Source 6: WorkingNomads public API
  const workingNomadsTask = (async () => {
    try {
      const payload = await fetchJsonWithTimeout('https://www.workingnomads.com/api/exposed_jobs/');
      const rows = Array.isArray(payload) ? payload : [];
      const out: ExternalJobDTO[] = [];
      for (const raw of rows) {
        const item = raw as {
          url?: string;
          title?: string;
          description?: string;
          company_name?: string;
          category_name?: string;
          tags?: string;
          location?: string;
          pub_date?: string;
        };
        const url = sanitizeExternalUrl(item.url);
        if (!url || !item.title || !item.company_name) continue;
        const tags = typeof item.tags === 'string' ? item.tags.split(',').map((t) => t.trim()) : [];
        const category = inferCategory(item.title, [...tags, item.category_name || '']);
        const location = safeString(item.location, 100) || 'Worldwide (Remote)';
        const desc = stripHtml(item.description, 1600);
        const visa = detectExplicitVisaSponsorship(`${item.title} ${desc}`);
        out.push({
          id: `ext-wn-${crypto.createHash('sha1').update(url).digest('hex').slice(0, 12)}`,
          employerId: 'external-workingnomads',
          title: safeString(item.title, 140),
          companyName: safeString(item.company_name, 140),
          destinationCountry: inferCountry(location, 'Remote / Worldwide'),
          location,
          city: 'Remote',
          category,
          industry: inferIndustry(category),
          workMode: 'remote',
          salaryLabel: 'See official listing',
          currency: 'USD',
          employmentType: inferEmploymentType(item.title, 'remote', tags),
          vacancies: 1,
          experienceLevel: inferExperience(item.title, tags),
          shortDescription: desc.slice(0, 200),
          description: desc,
          deadline: 'Open until filled',
          visaSponsorship: visa,
          sponsorshipStatus: visa ? 'confirmed' : 'unconfirmed',
          eligibleNationalities: detectEligibleNationalities(desc),
          relocationAssistance: /\brelocat/i.test(desc),
          verifiedEmployer: false,
          isSample: false,
          isExternal: true,
          sourceName: 'WorkingNomads',
          sourceUrl: url,
          publishedAt: item.pub_date ? item.pub_date.slice(0, 10) : nowIso,
          lastVerifiedAt: nowIso,
          featured: false,
          approvalStatus: 'approved',
          tintKey: TINT_KEYS[out.length % TINT_KEYS.length],
          imageKey: inferImageKey(category),
        });
      }
      pushSourceJobs('WorkingNomads', out);
    } catch (err) {
      sources.push({ name: 'WorkingNomads', ok: false, count: 0, note: err instanceof Error ? err.message : 'Unavailable' });
    }
  })();

  // Source 7: WeWorkRemotely RSS Feed
  const wwrTask = (async () => {
    try {
      const xml = await fetchTextWithTimeout('https://weworkremotely.com/remote-jobs.rss', 12000);
      const blocks = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
      const out: ExternalJobDTO[] = [];
      for (const block of blocks.slice(0, 120)) {
        const rawTitle = decodeHtmlEntities(extractXmlTag(block, 'title'));
        const url = sanitizeExternalUrl(extractXmlTag(block, 'link'));
        if (!rawTitle || !url) continue;
        const colonIdx = rawTitle.indexOf(':');
        const companyName = colonIdx > 1 ? rawTitle.slice(0, colonIdx).trim() : 'Verified Employer';
        const title = colonIdx > 1 ? rawTitle.slice(colonIdx + 1).trim() : rawTitle;
        const region = decodeHtmlEntities(extractXmlTag(block, 'region')) || 'Anywhere in the World';
        const rawDesc = extractXmlTag(block, 'description');
        const desc = stripHtml(rawDesc, 1500);
        const pubRaw = extractXmlTag(block, 'pubDate');
        const pubDate = pubRaw && !Number.isNaN(Date.parse(pubRaw)) ? new Date(pubRaw).toISOString().slice(0, 10) : nowIso;
        const logoMatch = block.match(/<media:content[^>]+url="([^"]+)"/i);
        const logoUrl = logoMatch ? sanitizeExternalUrl(logoMatch[1]) : '';
        const cat = inferCategory(title, [extractXmlTag(block, 'category')]);
        const visa = detectExplicitVisaSponsorship(`${title} ${desc}`);
        out.push({
          id: `ext-wwr-${crypto.createHash('sha1').update(url).digest('hex').slice(0, 12)}`,
          employerId: 'external-wwr',
          title: safeString(title, 140),
          companyName: safeString(companyName, 140),
          companyLogo: logoUrl || undefined,
          destinationCountry: inferCountry(region, 'Remote / Worldwide'),
          location: safeString(region, 100),
          city: 'Remote',
          category: cat,
          industry: inferIndustry(cat),
          workMode: 'remote',
          salaryLabel: 'See official listing',
          currency: 'USD',
          employmentType: inferEmploymentType(title, 'remote'),
          vacancies: 1,
          experienceLevel: inferExperience(title),
          shortDescription: desc.slice(0, 200) || `Remote vacancy at ${companyName}.`,
          description: desc || `Published via WeWorkRemotely for ${companyName}.`,
          deadline: 'Open until filled',
          visaSponsorship: visa,
          sponsorshipStatus: visa ? 'confirmed' : 'unconfirmed',
          eligibleNationalities: detectEligibleNationalities(desc),
          relocationAssistance: /\brelocat/i.test(desc),
          verifiedEmployer: false,
          isSample: false,
          isExternal: true,
          sourceName: 'WeWorkRemotely',
          sourceUrl: url,
          publishedAt: pubDate,
          lastVerifiedAt: nowIso,
          featured: false,
          approvalStatus: 'approved',
          tintKey: TINT_KEYS[out.length % TINT_KEYS.length],
          imageKey: inferImageKey(cat),
        });
      }
      pushSourceJobs('WeWorkRemotely', out);
    } catch (err) {
      sources.push({ name: 'WeWorkRemotely', ok: false, count: 0, note: err instanceof Error ? err.message : 'Unavailable' });
    }
  })();

  // Source 8: Official Employer Career Boards (Greenhouse Public API — direct employer vacancies)
  const greenhouseBoards: { slug: string; company: string; defaultCountry: string; max: number }[] = [
    { slug: 'canonical', company: 'Canonical', defaultCountry: 'Remote / Worldwide', max: 180 },
    { slug: 'cloudflare', company: 'Cloudflare', defaultCountry: 'United States', max: 180 },
    { slug: 'gitlab', company: 'GitLab', defaultCountry: 'Remote / Worldwide', max: 150 },
    { slug: 'airbnb', company: 'Airbnb', defaultCountry: 'United States', max: 140 },
    { slug: 'deliveroo', company: 'Deliveroo', defaultCountry: 'United Kingdom', max: 140 },
    { slug: 'monzo', company: 'Monzo', defaultCountry: 'United Kingdom', max: 65 },
    { slug: 'stripe', company: 'Stripe', defaultCountry: 'United States', max: 150 },
  ];

  const greenhouseTask = (async () => {
    const out: ExternalJobDTO[] = [];
    const results = await Promise.allSettled(
      greenhouseBoards.map(async (board) => {
        const payload = (await fetchJsonWithTimeout(`https://boards-api.greenhouse.io/v1/boards/${board.slug}/jobs`, 12000)) as {
          jobs?: {
            id?: number;
            title?: string;
            absolute_url?: string;
            updated_at?: string;
            location?: { name?: string };
            departments?: { name?: string }[];
            metadata?: { name?: string; value?: unknown }[];
          }[];
        };
        const rows = Array.isArray(payload.jobs) ? payload.jobs.slice(0, board.max) : [];
        return { board, rows };
      })
    );
    for (const r of results) {
      if (r.status !== 'fulfilled') continue;
      const { board, rows } = r.value;
      for (const item of rows) {
        const url = sanitizeExternalUrl(item.absolute_url);
        if (!url || !item.title) continue;
        const locName = safeString(item.location?.name, 110) || board.defaultCountry;
        const deptNames = Array.isArray(item.departments) ? item.departments.map((d) => d.name || '').filter(Boolean) : [];
        const category = inferCategory(item.title, deptNames);
        const isRemote = /remote|home based|anywhere|worldwide/i.test(locName);
        const workMode: 'on-site' | 'remote' | 'hybrid' = isRemote ? 'remote' : /hybrid/i.test(locName) ? 'hybrid' : 'on-site';
        const publishedAt = item.updated_at ? item.updated_at.slice(0, 10) : nowIso;
        const desc = `Direct official vacancy at ${board.company}${deptNames.length ? ` (${deptNames.join(', ')})` : ''} located in ${locName}. Apply directly on ${board.company}'s official careers page.`;
        out.push({
          id: `ext-gh-${board.slug}-${item.id || crypto.createHash('sha1').update(url).digest('hex').slice(0, 8)}`,
          employerId: `external-gh-${board.slug}`,
          title: safeString(item.title, 140),
          companyName: board.company,
          destinationCountry: inferCountry(locName, board.defaultCountry),
          location: locName,
          city: locName.split(',')[0]?.trim().slice(0, 80),
          category,
          industry: inferIndustry(category),
          workMode,
          salaryLabel: 'See official listing',
          currency: 'USD',
          employmentType: inferEmploymentType(item.title, isRemote ? 'remote' : 'full-time', deptNames),
          vacancies: 1,
          experienceLevel: inferExperience(item.title, deptNames),
          shortDescription: desc.slice(0, 200),
          description: desc,
          deadline: 'Open until filled',
          visaSponsorship: false,
          sponsorshipStatus: 'unconfirmed',
          relocationAssistance: false,
          verifiedEmployer: true,
          isSample: false,
          isExternal: true,
          sourceName: `${board.company} Careers`,
          sourceUrl: url,
          publishedAt,
          lastVerifiedAt: nowIso,
          featured: false,
          approvalStatus: 'approved',
          tintKey: TINT_KEYS[out.length % TINT_KEYS.length],
          imageKey: inferImageKey(category),
        });
      }
    }
    pushSourceJobs('Official Employer Boards', out, `${greenhouseBoards.length} global employer career sites`);
  })();

  // Source 9: Optional Adzuna API (server-side only)
  const adzunaTask = (async () => {
    const adzunaAppId = process.env.ADZUNA_APP_ID?.trim();
    const adzunaAppKey = process.env.ADZUNA_APP_KEY?.trim();
    if (!adzunaAppId || !adzunaAppKey) {
      sources.push({ name: 'Adzuna', ok: false, count: 0, note: 'Set ADZUNA_APP_ID & ADZUNA_APP_KEY', requiresKey: true });
      return;
    }
    try {
      const markets: { cc: string; country: string; curr: string }[] = [
        { cc: 'gb', country: 'United Kingdom', curr: 'GBP' },
        { cc: 'us', country: 'United States', curr: 'USD' },
        { cc: 'ca', country: 'Canada', curr: 'CAD' },
        { cc: 'de', country: 'Germany', curr: 'EUR' },
        { cc: 'au', country: 'Australia', curr: 'AUD' },
        { cc: 'nz', country: 'New Zealand', curr: 'NZD' },
        { cc: 'nl', country: 'Netherlands', curr: 'EUR' },
        { cc: 'za', country: 'South Africa', curr: 'ZAR' },
        { cc: 'sg', country: 'Singapore', curr: 'SGD' },
      ];
      const out: ExternalJobDTO[] = [];
      for (const m of markets) {
        const adUrl = `https://api.adzuna.com/v1/api/jobs/${m.cc}/search/1?app_id=${encodeURIComponent(adzunaAppId)}&app_key=${encodeURIComponent(adzunaAppKey)}&results_per_page=25&content-type=application/json`;
        const payload = (await fetchJsonWithTimeout(adUrl, 10000)) as {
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
        for (const item of payload.results || []) {
          const url = sanitizeExternalUrl(item.redirect_url);
          if (!url || !item.title || !item.company?.display_name) continue;
          const cat = inferCategory(item.title, [item.category?.label || '']);
          const desc = stripHtml(item.description, 1500);
          const visa = detectExplicitVisaSponsorship(`${item.title} ${desc}`);
          out.push({
            id: `ext-adz-${m.cc}-${item.id || crypto.createHash('sha1').update(url).digest('hex').slice(0, 8)}`,
            employerId: 'external-adzuna',
            title: stripHtml(item.title, 140),
            companyName: safeString(item.company.display_name, 140),
            destinationCountry: m.country,
            location: safeString(item.location?.display_name, 120) || m.country,
            city: safeString(item.location?.display_name?.split(',')[0], 80),
            category: cat,
            industry: inferIndustry(cat),
            workMode: /remote/i.test(`${item.title} ${desc}`) ? 'remote' : 'on-site',
            salaryMin: item.salary_min,
            salaryMax: item.salary_max,
            salaryLabel: inferSalaryFromRange(item.salary_min, item.salary_max, m.curr),
            currency: m.curr,
            employmentType: inferEmploymentType(item.title, item.contract_type || ''),
            vacancies: 1,
            experienceLevel: inferExperience(item.title),
            shortDescription: desc.slice(0, 200),
            description: desc,
            deadline: 'Open until filled',
            visaSponsorship: visa,
            sponsorshipStatus: visa ? 'confirmed' : 'unconfirmed',
            eligibleNationalities: detectEligibleNationalities(desc),
            relocationAssistance: /\brelocat/i.test(desc),
            verifiedEmployer: false,
            isSample: false,
            isExternal: true,
            sourceName: 'Adzuna',
            sourceUrl: url,
            publishedAt: item.created ? item.created.slice(0, 10) : nowIso,
            lastVerifiedAt: nowIso,
            featured: false,
            approvalStatus: 'approved',
            tintKey: TINT_KEYS[out.length % TINT_KEYS.length],
            imageKey: inferImageKey(cat),
          });
        }
      }
      pushSourceJobs('Adzuna', out);
    } catch (err) {
      sources.push({ name: 'Adzuna', ok: false, count: 0, note: err instanceof Error ? err.message : 'Unavailable' });
    }
  })();

  // Source 10: Optional Jooble API (server-side only — Africa, Middle East, UK, US, Canada, Germany, Australia)
  const joobleTask = (async () => {
    const joobleKey = process.env.JOOBLE_API_KEY?.trim();
    if (!joobleKey) {
      sources.push({ name: 'Jooble', ok: false, count: 0, note: 'Set JOOBLE_API_KEY', requiresKey: true });
      return;
    }
    try {
      const targetLocations = ['Kenya', 'Nigeria', 'South Africa', 'United Arab Emirates', 'Saudi Arabia', 'United Kingdom', 'Canada', 'Germany', 'Australia'];
      const out: ExternalJobDTO[] = [];
      for (const loc of targetLocations) {
        const res = await fetch(`https://jooble.org/api/${encodeURIComponent(joobleKey)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ keywords: 'visa sponsorship OR nurse OR engineer OR hospitality OR driver OR IT', location: loc, page: 1 }),
        });
        if (!res.ok) continue;
        const payload = (await res.json()) as {
          jobs?: {
            title?: string;
            location?: string;
            snippet?: string;
            salary?: string;
            source?: string;
            type?: string;
            link?: string;
            company?: string;
            updated?: string;
            id?: string | number;
          }[];
        };
        for (const item of (payload.jobs || []).slice(0, 20)) {
          const url = sanitizeExternalUrl(item.link);
          if (!url || !item.title) continue;
          const desc = stripHtml(item.snippet, 1200);
          const cat = inferCategory(item.title, [item.type || '']);
          const visa = detectExplicitVisaSponsorship(`${item.title} ${desc}`);
          out.push({
            id: `ext-jbl-${item.id || crypto.createHash('sha1').update(url).digest('hex').slice(0, 10)}`,
            employerId: 'external-jooble',
            title: stripHtml(item.title, 140),
            companyName: safeString(item.company || item.source || 'Employer via Jooble', 140),
            destinationCountry: inferCountry(item.location || loc, loc),
            location: safeString(item.location, 120) || loc,
            city: safeString((item.location || '').split(',')[0], 80),
            category: cat,
            industry: inferIndustry(cat),
            workMode: /remote/i.test(`${item.title} ${item.location || ''}`) ? 'remote' : 'on-site',
            salaryLabel: safeString(item.salary, 80) || 'See official listing',
            currency: 'USD',
            employmentType: inferEmploymentType(item.title, item.type || ''),
            vacancies: 1,
            experienceLevel: inferExperience(item.title),
            shortDescription: desc.slice(0, 200),
            description: desc,
            deadline: 'Open until filled',
            visaSponsorship: visa,
            sponsorshipStatus: visa ? 'confirmed' : 'unconfirmed',
            eligibleNationalities: detectEligibleNationalities(desc),
            relocationAssistance: /\brelocat/i.test(desc),
            verifiedEmployer: false,
            isSample: false,
            isExternal: true,
            sourceName: 'Jooble',
            sourceUrl: url,
            publishedAt: item.updated ? item.updated.slice(0, 10) : nowIso,
            lastVerifiedAt: nowIso,
            featured: false,
            approvalStatus: 'approved',
            tintKey: TINT_KEYS[out.length % TINT_KEYS.length],
            imageKey: inferImageKey(cat),
          });
        }
      }
      pushSourceJobs('Jooble', out);
    } catch (err) {
      sources.push({ name: 'Jooble', ok: false, count: 0, note: err instanceof Error ? err.message : 'Unavailable' });
    }
  })();

  // Source 11: Optional USAJobs API (server-side only — official US Federal government jobs)
  const usajobsTask = (async () => {
    const apiKey = process.env.USAJOBS_API_KEY?.trim();
    const userEmail = process.env.USAJOBS_EMAIL?.trim();
    if (!apiKey || !userEmail) {
      sources.push({ name: 'USAJobs', ok: false, count: 0, note: 'Set USAJOBS_API_KEY & USAJOBS_EMAIL', requiresKey: true });
      return;
    }
    try {
      const payload = (await fetchJsonWithTimeout('https://data.usajobs.gov/api/Search?ResultsPerPage=50', 10000, {
        'Authorization-Key': apiKey,
        'User-Agent': userEmail,
      })) as {
        SearchResult?: {
          SearchResultItems?: {
            MatchedObjectId?: string;
            MatchedObjectDescriptor?: {
              PositionTitle?: string;
              OrganizationName?: string;
              PositionLocationDisplay?: string;
              PositionURI?: string;
              PublicationStartDate?: string;
              ApplicationCloseDate?: string;
              UserArea?: { Details?: { JobSummary?: string } };
              PositionRemuneration?: { MinimumRange?: string; MaximumRange?: string }[];
            };
          }[];
        };
      };
      const items = payload.SearchResult?.SearchResultItems || [];
      const out: ExternalJobDTO[] = [];
      for (const entry of items) {
        const d = entry.MatchedObjectDescriptor;
        const url = sanitizeExternalUrl(d?.PositionURI);
        if (!url || !d?.PositionTitle) continue;
        const deadline = d.ApplicationCloseDate ? d.ApplicationCloseDate.slice(0, 10) : 'Open until filled';
        if (!isFutureOrOpenDeadline(deadline, nowIso)) continue;
        const desc = stripHtml(d.UserArea?.Details?.JobSummary, 1400);
        const cat = inferCategory(d.PositionTitle);
        const rem = d.PositionRemuneration?.[0];
        const minSal = rem?.MinimumRange ? Number(rem.MinimumRange) : undefined;
        const maxSal = rem?.MaximumRange ? Number(rem.MaximumRange) : undefined;
        out.push({
          id: `ext-usaj-${entry.MatchedObjectId || crypto.createHash('sha1').update(url).digest('hex').slice(0, 8)}`,
          employerId: 'external-usajobs',
          title: safeString(d.PositionTitle, 140),
          companyName: safeString(d.OrganizationName || 'U.S. Government', 140),
          destinationCountry: 'United States',
          location: safeString(d.PositionLocationDisplay, 120) || 'United States',
          city: safeString((d.PositionLocationDisplay || '').split(',')[0], 80),
          category: cat,
          industry: inferIndustry(cat),
          workMode: /remote|telework/i.test(`${d.PositionTitle} ${desc}`) ? 'remote' : 'on-site',
          salaryMin: minSal,
          salaryMax: maxSal,
          salaryLabel: inferSalaryFromRange(minSal, maxSal, 'USD'),
          currency: 'USD',
          employmentType: 'Full-time',
          vacancies: 1,
          experienceLevel: inferExperience(d.PositionTitle),
          shortDescription: desc.slice(0, 200),
          description: desc,
          deadline,
          visaSponsorship: false,
          sponsorshipStatus: 'unconfirmed',
          relocationAssistance: false,
          verifiedEmployer: true,
          isSample: false,
          isExternal: true,
          sourceName: 'USAJobs',
          sourceUrl: url,
          publishedAt: d.PublicationStartDate ? d.PublicationStartDate.slice(0, 10) : nowIso,
          lastVerifiedAt: nowIso,
          featured: false,
          approvalStatus: 'approved',
          tintKey: TINT_KEYS[out.length % TINT_KEYS.length],
          imageKey: inferImageKey(cat),
        });
      }
      pushSourceJobs('USAJobs', out);
    } catch (err) {
      sources.push({ name: 'USAJobs', ok: false, count: 0, note: err instanceof Error ? err.message : 'Unavailable' });
    }
  })();

  await Promise.allSettled([
    arbeitnowTask,
    remoteOkTask,
    jobicyTask,
    remotiveTask,
    himalayasTask,
    workingNomadsTask,
    wwrTask,
    greenhouseTask,
    adzunaTask,
    joobleTask,
    usajobsTask,
  ]);

  // Deduplicate by URL and normalized (title + company + location)
  // Prefer entries marked visaSponsorship: true if duplicated across Arbeitnow visa & general pages
  const byKey = new Map<string, ExternalJobDTO>();
  const seenUrls = new Set<string>();
  for (const job of rawJobs) {
    if (!isFutureOrOpenDeadline(job.deadline, nowIso)) continue;
    const normUrl = job.sourceUrl.toLowerCase().split('?')[0];
    const sig = `${job.title.toLowerCase().replace(/[^a-z0-9]/g, '')}|${job.companyName.toLowerCase().replace(/[^a-z0-9]/g, '')}|${job.destinationCountry.toLowerCase()}`;
    const existing = byKey.get(sig);
    if (existing) {
      if (job.visaSponsorship && !existing.visaSponsorship) {
        existing.visaSponsorship = true;
        existing.sponsorshipStatus = 'confirmed';
      }
      if (!existing.companyLogo && job.companyLogo) existing.companyLogo = job.companyLogo;
      if (existing.salaryLabel === 'See official listing' && job.salaryLabel !== 'See official listing') {
        existing.salaryLabel = job.salaryLabel;
        existing.salaryMin = job.salaryMin;
        existing.salaryMax = job.salaryMax;
      }
      continue;
    }
    if (seenUrls.has(normUrl)) continue;
    seenUrls.add(normUrl);
    byKey.set(sig, job);
  }

  const jobs = Array.from(byKey.values()).sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));

  const categoryCounts: Record<string, number> = {};
  const countryCounts: Record<string, number> = {};
  let totalVisaSponsored = 0;

  const companyMap = new Map<string, ExternalCompanyDTO>();
  for (const job of jobs) {
    categoryCounts[job.category] = (categoryCounts[job.category] || 0) + 1;
    countryCounts[job.destinationCountry] = (countryCounts[job.destinationCountry] || 0) + 1;
    if (job.visaSponsorship) totalVisaSponsored++;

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
        verified: job.verifiedEmployer,
        isExternal: true,
        sourceName: job.sourceName,
      });
    }
  }

  const companies = Array.from(companyMap.values()).sort((a, b) => b.vacancyCount - a.vacancyCount);

  const cache: ExternalFeedCache = {
    fetchedAt: Date.now(),
    syncDurationMs: Date.now() - startedAt,
    jobs,
    companies,
    sources,
    lastVerifiedAt: new Date().toISOString(),
    totalVisaSponsored,
    totalCountries: Object.keys(countryCounts).length,
    categoryCounts,
    countryCounts,
  };

  // Only replace existing non-empty cache if the new sync retrieved real jobs
  if (jobs.length > 0 || !externalCache) {
    externalCache = cache;
  }
  console.log(
    `[JobSync] Synced ${jobs.length} unique active jobs (${totalVisaSponsored} visa-sponsored, ${companies.length} companies, ${sources.filter((s) => s.ok).length} active sources) in ${cache.syncDurationMs}ms`
  );
  return externalCache || cache;
}

async function fetchExternalOpportunities(force = false): Promise<ExternalFeedCache> {
  const now = Date.now();
  if (!force && externalCache && externalCache.jobs.length > 0 && now - externalCache.fetchedAt < EXTERNAL_CACHE_TTL_MS) {
    return externalCache;
  }
  if (!syncInFlight) {
    syncInFlight = runExternalSync().finally(() => {
      syncInFlight = null;
    });
  }
  return syncInFlight;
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

function readDiskRatesCache(): RatesCache | null {
  try {
    if (!fs.existsSync(RATES_CACHE_FILE)) return null;
    const raw = fs.readFileSync(RATES_CACHE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<RatesCache>;
    if (!parsed.rates || typeof parsed.rates !== 'object' || typeof parsed.rates.USD !== 'number') {
      return null;
    }
    return {
      fetchedAt: typeof parsed.fetchedAt === 'number' ? parsed.fetchedAt : Date.now(),
      timeLastUpdateUtc: parsed.timeLastUpdateUtc || new Date().toISOString(),
      provider: parsed.provider || 'cached-rates',
      source: 'cached',
      rates: parsed.rates,
    };
  } catch {
    return null;
  }
}

function writeDiskRatesCache(cache: RatesCache): void {
  try {
    const dir = path.dirname(RATES_CACHE_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(RATES_CACHE_FILE, JSON.stringify(cache, null, 2), 'utf8');
  } catch {
    // Non-fatal on read-only filesystems
  }
}

function readFallbackRates(): RatesCache {
  try {
    if (fs.existsSync(RATES_FALLBACK_FILE)) {
      const raw = fs.readFileSync(RATES_FALLBACK_FILE, 'utf8');
      const parsed = JSON.parse(raw) as { updatedAt?: string; rates?: Record<string, number> };
      if (parsed.rates && typeof parsed.rates === 'object') {
        return {
          fetchedAt: Date.now(),
          timeLastUpdateUtc: parsed.updatedAt || new Date().toISOString(),
          provider: 'admin-fallback',
          source: 'fallback',
          rates: { ...BASELINE_FALLBACK_RATES, ...parsed.rates, USD: 1 },
        };
      }
    }
  } catch {
    // Fall through to baseline fallback rates
  }
  return {
    fetchedAt: Date.now(),
    timeLastUpdateUtc: new Date().toISOString(),
    provider: 'configured-fallback',
    source: 'fallback',
    rates: { ...BASELINE_FALLBACK_RATES },
  };
}

async function fetchFxJsonWithTimeout(url: string, timeoutMs = 6000): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchLiveExchangeRates(forceRefresh = false): Promise<RatesCache> {
  const now = Date.now();
  if (!forceRefresh && ratesCache && ratesCache.source === 'live' && now - ratesCache.fetchedAt < RATES_CACHE_TTL_MS) {
    return ratesCache;
  }

  const configuredUrl = process.env.EXCHANGE_RATE_API_URL?.trim();
  const providers: Array<{ name: string; url: string; parse: (raw: unknown) => { rates: Record<string, number>; updatedAt: string } | null }> = [];

  if (configuredUrl && configuredUrl.startsWith('https://')) {
    providers.push({
      name: 'configured-api',
      url: configuredUrl,
      parse: (raw) => {
        const d = raw as { rates?: Record<string, number>; conversion_rates?: Record<string, number>; time_last_update_utc?: string; date?: string };
        const rates = d.rates || d.conversion_rates;
        if (!rates || typeof rates !== 'object') return null;
        return { rates: { ...rates, USD: 1 }, updatedAt: d.time_last_update_utc || d.date || new Date().toISOString() };
      },
    });
  }

  providers.push(
    {
      name: 'open.er-api.com',
      url: 'https://open.er-api.com/v6/latest/USD',
      parse: (raw) => {
        const d = raw as { rates?: Record<string, number>; time_last_update_utc?: string };
        if (!d.rates || typeof d.rates.KES !== 'number') return null;
        return { rates: { ...d.rates, USD: 1 }, updatedAt: d.time_last_update_utc || new Date().toISOString() };
      },
    },
    {
      name: 'api.exchangerate-api.com',
      url: 'https://api.exchangerate-api.com/v4/latest/USD',
      parse: (raw) => {
        const d = raw as { rates?: Record<string, number>; time_last_updated?: number; date?: string };
        if (!d.rates || typeof d.rates.KES !== 'number') return null;
        const updatedAt = d.time_last_updated ? new Date(d.time_last_updated * 1000).toISOString() : d.date || new Date().toISOString();
        return { rates: { ...d.rates, USD: 1 }, updatedAt };
      },
    },
    {
      name: 'currency-api.pages.dev',
      url: 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json',
      parse: (raw) => {
        const d = raw as { date?: string; usd?: Record<string, number> };
        if (!d.usd || typeof d.usd.kes !== 'number') return null;
        const upperRates: Record<string, number> = { USD: 1 };
        for (const [k, v] of Object.entries(d.usd)) {
          if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
            upperRates[k.toUpperCase()] = v;
          }
        }
        return { rates: upperRates, updatedAt: d.date || new Date().toISOString() };
      },
    }
  );

  for (const p of providers) {
    try {
      const json = await fetchFxJsonWithTimeout(p.url, 6000);
      const parsed = p.parse(json);
      if (parsed && parsed.rates) {
        const fresh: RatesCache = {
          fetchedAt: now,
          timeLastUpdateUtc: parsed.updatedAt,
          provider: p.name,
          source: 'live',
          rates: { ...BASELINE_FALLBACK_RATES, ...parsed.rates, USD: 1 },
        };
        ratesCache = fresh;
        writeDiskRatesCache(fresh);
        return fresh;
      }
    } catch {
      // Try next provider seamlessly
    }
  }

  // Fallback Tier 3: In-memory stale cache or persisted disk cache
  if (ratesCache && ratesCache.rates && Object.keys(ratesCache.rates).length > 0) {
    return { ...ratesCache, source: 'cached' };
  }
  const diskCache = readDiskRatesCache();
  if (diskCache) {
    ratesCache = diskCache;
    return diskCache;
  }

  // Fallback Tier 4: Admin-maintained fallback file or baseline table
  const fallback = readFallbackRates();
  ratesCache = fallback;
  return fallback;
}

// Pre-warm exchange rates on startup and refresh periodically (never crashes server)
void fetchLiveExchangeRates().catch(() => undefined);
const fxRefreshTimer = setInterval(() => {
  void fetchLiveExchangeRates(true).catch(() => undefined);
}, RATES_REFRESH_INTERVAL_MS);
fxRefreshTimer.unref();

function loadSeedCacheFromDisk(): ExternalFeedCache | null {
  try {
    const seedPath = path.resolve(__dirname, 'public', 'data', 'jobs-seed.json');
    if (!fs.existsSync(seedPath)) return null;
    const raw = fs.readFileSync(seedPath, 'utf8');
    const parsed = JSON.parse(raw) as {
      generatedAt?: string;
      jobs?: ExternalJobDTO[];
      companies?: ExternalCompanyDTO[];
    };
    const jobs = Array.isArray(parsed.jobs) ? parsed.jobs : [];
    const companies = Array.isArray(parsed.companies) ? parsed.companies : [];
    if (jobs.length === 0) return null;
    const categoryCounts: Record<string, number> = {};
    const countryCounts: Record<string, number> = {};
    const sourceCounts = new Map<string, number>();
    let totalVisaSponsored = 0;
    for (const j of jobs) {
      if (j.category) categoryCounts[j.category] = (categoryCounts[j.category] || 0) + 1;
      if (j.destinationCountry) countryCounts[j.destinationCountry] = (countryCounts[j.destinationCountry] || 0) + 1;
      if (j.sourceName) sourceCounts.set(j.sourceName, (sourceCounts.get(j.sourceName) || 0) + 1);
      if (j.visaSponsorship || j.sponsorshipStatus === 'confirmed' || j.sponsorshipStatus === 'subject_to_eligibility') {
        totalVisaSponsored++;
      }
    }
    const sources: ExternalSourceStatusDTO[] = Array.from(sourceCounts.entries()).map(([name, count]) => ({
      name,
      ok: true,
      count,
      note: 'Pre-populated database',
    }));
    return {
      fetchedAt: Date.now(),
      syncDurationMs: 0,
      jobs,
      companies,
      sources,
      lastVerifiedAt: parsed.generatedAt || new Date().toISOString().split('T')[0],
      totalVisaSponsored,
      totalCountries: Object.keys(countryCounts).length,
      categoryCounts,
      countryCounts,
    };
  } catch (err) {
    console.warn('[JobSeed] Unable to load pre-populated seed on server startup:', err instanceof Error ? err.message : err);
    return null;
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));
  registerAuthAndDbRoutes(app);
  if (!externalCache) {
    externalCache = loadSeedCacheFromDisk();
    if (externalCache) {
      console.log(`[JobSeed] Pre-warmed ${externalCache.jobs.length} jobs across ${externalCache.totalCountries} countries from disk.`);
    }
  }

  // Basic security headers (no X-Frame-Options because preview runs in an iframe)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'terralink-careers-api', timestamp: new Date().toISOString() });
  });

  // Homepage summary endpoint: real aggregate counts + curated category sections
  app.get('/api/opportunities/summary', async (_req: Request, res: Response) => {
    try {
      const feed = await fetchExternalOpportunities();
      const africanSet = new Set([
        'Kenya', 'Nigeria', 'Ghana', 'Uganda', 'Tanzania', 'South Africa',
        'Rwanda', 'Ethiopia', 'Botswana', 'Zambia', 'Zimbabwe', 'Egypt', 'Morocco',
      ]);
      const slice = (pred: (j: ExternalJobDTO) => boolean, limitCount = 8) =>
        feed.jobs.filter(pred).slice(0, limitCount);

      res.json({
        totalActiveJobs: feed.jobs.length,
        totalVisaSponsored: feed.totalVisaSponsored,
        totalCompanies: feed.companies.length,
        totalCountries: feed.totalCountries,
        connectedSourcesCount: feed.sources.filter((s) => s.ok).length,
        sources: feed.sources,
        lastVerifiedAt: feed.lastVerifiedAt,
        syncDurationMs: feed.syncDurationMs,
        sections: {
          visaSponsorship: slice((j) => j.visaSponsorship, 8),
          latest: feed.jobs.slice(0, 8),
          nearYou: slice((j) => africanSet.has(j.destinationCountry) || j.workMode === 'remote', 8),
          remote: slice((j) => j.workMode === 'remote', 8),
          healthcare: slice((j) => ['Healthcare and Medical', 'Nursing and Caregiving', 'Medical Laboratory'].includes(j.category), 4),
          engineering: slice((j) => ['Engineering', 'Construction', 'Oil and Gas', 'Manufacturing', 'Skilled Trades'].includes(j.category), 4),
          technology: slice((j) => ['Information Technology', 'Software Development', 'Artificial Intelligence', 'Cybersecurity'].includes(j.category), 4),
          hospitality: slice((j) => ['Hospitality and Tourism', 'Hotels and Restaurants'].includes(j.category), 4),
          entryLevel: slice((j) => j.experienceLevel === 'Entry Level (0–1 yr)' || ['Driving', 'Warehouse and Factory', 'Transport and Logistics', 'Customer Service', 'Cleaning and General Labour', 'Security', 'Domestic and Home Care'].includes(j.category), 4),
        },
      });
    } catch (error) {
      res.status(502).json({
        error: 'Unable to load live opportunity summary.',
        details: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  // Protected manual refresh trigger with cooldown to respect upstream APIs
  app.post('/api/opportunities/sync', async (_req: Request, res: Response) => {
    const now = Date.now();
    if (now - lastManualSyncAt < MANUAL_SYNC_COOLDOWN_MS && externalCache) {
      res.json({
        ok: true,
        cached: true,
        totalActiveJobs: externalCache.jobs.length,
        totalVisaSponsored: externalCache.totalVisaSponsored,
        connectedSourcesCount: externalCache.sources.filter((s) => s.ok).length,
        sources: externalCache.sources,
        lastVerifiedAt: externalCache.lastVerifiedAt,
      });
      return;
    }
    lastManualSyncAt = now;
    try {
      const feed = await fetchExternalOpportunities(true);
      res.json({
        ok: true,
        cached: false,
        totalActiveJobs: feed.jobs.length,
        totalVisaSponsored: feed.totalVisaSponsored,
        connectedSourcesCount: feed.sources.filter((s) => s.ok).length,
        sources: feed.sources,
        lastVerifiedAt: feed.lastVerifiedAt,
      });
    } catch (error) {
      res.status(502).json({ error: error instanceof Error ? error.message : 'Sync failed' });
    }
  });

  // Paginated live international job & company discovery endpoint
  app.get('/api/opportunities/search', async (req: Request, res: Response) => {
    try {
      const feed = await fetchExternalOpportunities();
      const q = safeString(req.query.q, 100).toLowerCase();
      const country = safeString(req.query.country, 80);
      const city = safeString(req.query.city, 80).toLowerCase();
      const industry = safeString(req.query.industry, 80);
      const category = safeString(req.query.category, 80);
      const experience = safeString(req.query.experience, 60);
      const employmentType = safeString(req.query.employmentType, 60);
      const workMode = safeString(req.query.workMode, 30);
      const minSalary = Number(req.query.minSalary || 0);
      const onlyVisa = req.query.visaSponsorship === 'true';
      const onlyInternships = req.query.internships === 'true';
      const sort = safeString(req.query.sort, 20) || 'newest';
      const page = Math.max(1, Number.parseInt(String(req.query.page || '1'), 10) || 1);
      const pageSize = Math.max(1, Math.min(100, Number.parseInt(String(req.query.pageSize || '24'), 10) || 24));

      let results = feed.jobs;
      if (onlyVisa) {
        results = results.filter((j) => j.visaSponsorship);
      }
      if (onlyInternships) {
        results = results.filter((j) =>
          ['Internship', 'Apprenticeship', 'Graduate Trainee'].includes(j.employmentType) ||
          /(intern|apprentice|graduate|trainee)/i.test(j.title)
        );
      }
      if (country && country !== 'All') {
        results = results.filter((j) => j.destinationCountry.toLowerCase() === country.toLowerCase());
      }
      if (city) {
        results = results.filter((j) => (j.city || j.location).toLowerCase().includes(city));
      }
      if (industry && industry !== 'All') {
        results = results.filter((j) => j.industry.toLowerCase() === industry.toLowerCase());
      }
      if (category && category !== 'All') {
        results = results.filter((j) => j.category.toLowerCase() === category.toLowerCase());
      }
      if (experience && experience !== 'All') {
        results = results.filter((j) => j.experienceLevel === experience);
      }
      if (employmentType && employmentType !== 'All') {
        results = results.filter((j) => j.employmentType.toLowerCase() === employmentType.toLowerCase());
      }
      if (workMode && workMode !== 'All') {
        results = results.filter((j) => j.workMode === workMode);
      }
      if (Number.isFinite(minSalary) && minSalary > 0) {
        results = results.filter((j) => (j.salaryMax ?? j.salaryMin ?? 0) >= minSalary);
      }
      if (q) {
        results = results.filter(
          (j) =>
            j.title.toLowerCase().includes(q) ||
            j.companyName.toLowerCase().includes(q) ||
            j.location.toLowerCase().includes(q) ||
            j.destinationCountry.toLowerCase().includes(q) ||
            j.category.toLowerCase().includes(q) ||
            j.industry.toLowerCase().includes(q) ||
            (j.sourceName || '').toLowerCase().includes(q) ||
            j.shortDescription.toLowerCase().includes(q)
        );
      }

      if (sort === 'salary_high') {
        results = [...results].sort((a, b) => (b.salaryMax ?? b.salaryMin ?? -1) - (a.salaryMax ?? a.salaryMin ?? -1));
      } else if (sort === 'salary_low') {
        results = [...results].sort((a, b) => {
          const av = a.salaryMin ?? a.salaryMax ?? Number.MAX_SAFE_INTEGER;
          const bv = b.salaryMin ?? b.salaryMax ?? Number.MAX_SAFE_INTEGER;
          return av - bv;
        });
      }

      const filteredTotal = results.length;
      const totalPages = Math.max(1, Math.ceil(filteredTotal / pageSize));
      const safePage = Math.min(page, totalPages);
      const start = (safePage - 1) * pageSize;
      const pagedJobs = results.slice(start, start + pageSize);

      res.json({
        jobs: pagedJobs,
        filteredTotal,
        page: safePage,
        pageSize,
        totalPages,
        totalActiveJobs: feed.jobs.length,
        totalVisaSponsored: feed.totalVisaSponsored,
        totalCountries: feed.totalCountries,
        connectedSourcesCount: feed.sources.filter((s) => s.ok).length,
        companies: feed.companies.slice(0, 120),
        totalCompanies: feed.companies.length,
        sources: feed.sources,
        lastVerifiedAt: feed.lastVerifiedAt,
      });
    } catch (error) {
      res.status(502).json({
        error: 'Unable to fetch external opportunity feeds right now.',
        details: error instanceof Error ? error.message : 'Unknown error',
        jobs: [],
        filteredTotal: 0,
        totalActiveJobs: 0,
        totalVisaSponsored: 0,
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
    const feeParam = Number(req.query.usd ?? DEFAULT_FEE_USD);
    const usdAmount = Number.isFinite(feeParam) && feeParam >= 0 && feeParam <= 100 ? feeParam : DEFAULT_FEE_USD;
    const force = req.query.refresh === 'true';

    let cache: RatesCache;
    try {
      cache = await fetchLiveExchangeRates(force);
    } catch {
      cache = readDiskRatesCache() || readFallbackRates();
    }

    const supportedCurrencies = Array.from(new Set([...Object.values(COUNTRY_CURRENCY_MAP), ...Object.keys(BASELINE_FALLBACK_RATES)]));
    const filteredRates: Record<string, number> = {};
    for (const code of supportedCurrencies) {
      const val = cache.rates[code] ?? BASELINE_FALLBACK_RATES[code];
      if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
        filteredRates[code] = val;
      }
    }

    const country = safeString(req.query.country, 80);
    const selectedCurrency = COUNTRY_CURRENCY_MAP[country] || 'USD';
    const rate = filteredRates[selectedCurrency] ?? 1;
    const localAmount = Number((usdAmount * rate).toFixed(currencyDecimals(selectedCurrency)));

    res.json({
      base: 'USD',
      usdAmount,
      provider: cache.provider,
      source: cache.source,
      updatedAt: cache.timeLastUpdateUtc,
      rates: filteredRates,
      selected: country
        ? {
            country,
            currency: selectedCurrency,
            rate,
            localAmount,
          }
        : null,
    });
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
      mpesaCallbackConfigured: Boolean(process.env.MPESA_CALLBACK_URL?.trim() || process.env.APP_URL?.trim()),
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
        res.status(400).json({ error: 'Employer accounts are free and exempt from job seeker agency fees.' });
        return;
      }

      const feeUsdInput = Number(req.body?.usdAmount ?? DEFAULT_FEE_USD);
      const usdAmount =
        Number.isFinite(feeUsdInput) && feeUsdInput >= 1 && feeUsdInput <= 100 ? feeUsdInput : DEFAULT_FEE_USD;

      if (!userId || !userEmail || !country || !method) {
        res.status(400).json({ error: 'Missing required payment details (country, payment method, and account).' });
        return;
      }

      if (idempotencyKey && initiatedPayments.has(idempotencyKey)) {
        const prev = initiatedPayments.get(idempotencyKey)!;
        res.json({
          duplicatePrevented: true,
          status: prev.status === 'confirmed' ? 'confirmed' : 'pending',
          transaction: prev,
        });
        return;
      }

      const rates = await fetchLiveExchangeRates();
      const currency = COUNTRY_CURRENCY_MAP[country] || 'USD';
      const exchangeRate = rates.rates[currency] ?? BASELINE_FALLBACK_RATES[currency] ?? 1;
      const decimals = currencyDecimals(currency);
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
            CallBackURL: process.env.MPESA_CALLBACK_URL?.trim() || `${process.env.APP_URL || ''}/api/payments/mpesa/callback`,
            AccountReference: reference,
            TransactionDesc: 'Terralink USD 10 Agency Fee',
          }),
        });
        const stkData = (await stkRes.json()) as { ResponseCode?: string; CustomerMessage?: string; CheckoutRequestID?: string; errorMessage?: string };
        if (stkRes.ok && stkData.ResponseCode === '0') {
          const stkRecord = { ...record, checkoutRequestId: stkData.CheckoutRequestID };
          initiatedPayments.set(idempotencyKey || reference, stkRecord);
          initiatedPayments.set(reference, stkRecord);
          if (stkData.CheckoutRequestID) {
            initiatedPayments.set(stkData.CheckoutRequestID, stkRecord);
          }
          res.json({
            status: 'stk_push_sent',
            message: stkData.CustomerMessage || 'Check your phone and enter your M-Pesa PIN.',
            checkoutRequestId: stkData.CheckoutRequestID,
            transaction: stkRecord,
          });
          return;
        }
        res.status(502).json({
          error: stkData.errorMessage || 'M-Pesa STK Push request could not be completed. Please try again.',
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

    const ledgerEntry = initiatedPayments.get(reference) || (providerTxId ? initiatedPayments.get(providerTxId) : undefined);

    // Handle M-Pesa verification via Daraja callback status or STK Query API
    if (ledgerEntry?.provider === 'mpesa') {
      if (ledgerEntry.status === 'confirmed') {
        res.json({
          verified: true,
          status: 'confirmed',
          providerTxId: ledgerEntry.providerTxId || ledgerEntry.checkoutRequestId || '',
          amount: ledgerEntry.localAmount,
          currency: ledgerEntry.currency,
          receiptSignature: signReceipt(`${reference}|${ledgerEntry.localAmount}|${ledgerEntry.currency}|${ledgerEntry.providerTxId || ''}`),
        });
        return;
      }
      if (ledgerEntry.status === 'failed') {
        res.json({
          verified: false,
          status: 'failed',
          message: 'M-Pesa payment was cancelled or failed. You can retry.',
        });
        return;
      }
      if (
        ledgerEntry.checkoutRequestId &&
        process.env.MPESA_CONSUMER_KEY?.trim() &&
        process.env.MPESA_CONSUMER_SECRET?.trim() &&
        process.env.MPESA_SHORTCODE?.trim() &&
        process.env.MPESA_PASSKEY?.trim()
      ) {
        try {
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
          if (tokenRes.ok && tokenData.access_token) {
            const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);
            const shortcode = process.env.MPESA_SHORTCODE.trim();
            const passkey = process.env.MPESA_PASSKEY.trim();
            const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString('base64');
            const queryRes = await fetch(`${mpesaBase}/mpesa/stkpushquery/v1/query`, {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${tokenData.access_token}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                BusinessShortCode: shortcode,
                Password: password,
                Timestamp: timestamp,
                CheckoutRequestID: ledgerEntry.checkoutRequestId,
              }),
            });
            const queryData = (await queryRes.json()) as { ResultCode?: string | number; ResultDesc?: string };
            if (queryRes.ok && String(queryData.ResultCode) === '0') {
              ledgerEntry.status = 'confirmed';
              initiatedPayments.set(reference, ledgerEntry);
              res.json({
                verified: true,
                status: 'confirmed',
                providerTxId: ledgerEntry.checkoutRequestId,
                amount: ledgerEntry.localAmount,
                currency: ledgerEntry.currency,
                receiptSignature: signReceipt(`${reference}|${ledgerEntry.localAmount}|${ledgerEntry.currency}|${ledgerEntry.checkoutRequestId}`),
              });
              return;
            }
          }
        } catch {
          // Fall through to pending message
        }
      }
      res.json({
        verified: false,
        status: 'pending',
        message: 'Awaiting M-Pesa confirmation from Safaricom. Please complete the prompt on your phone and try checking again.',
      });
      return;
    }

    const secretKey = process.env.FLUTTERWAVE_SECRET_KEY?.trim();
    if (!secretKey) {
      res.json({
        verified: false,
        status: 'pending',
        message:
          'Payment verification is awaiting live gateway credentials on the server. Accounts are never activated without verified confirmation.',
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

  // Safaricom Daraja M-Pesa STK Push server-side callback
  app.post('/api/payments/mpesa/callback', (req: Request, res: Response) => {
    const stk = req.body?.Body?.stkCallback as
      | {
          CheckoutRequestID?: string;
          ResultCode?: number;
          ResultDesc?: string;
          CallbackMetadata?: { Item?: Array<{ Name?: string; Value?: string | number }> };
        }
      | undefined;

    if (!stk || !stk.CheckoutRequestID) {
      res.status(400).json({ ResultCode: 1, ResultDesc: 'Invalid callback payload.' });
      return;
    }

    const checkoutId = safeString(stk.CheckoutRequestID, 120);
    const existing = initiatedPayments.get(checkoutId);
    if (existing) {
      if (Number(stk.ResultCode) === 0) {
        const items = stk.CallbackMetadata?.Item || [];
        const amountItem = items.find((i) => i.Name === 'Amount');
        const receiptItem = items.find((i) => i.Name === 'MpesaReceiptNumber');
        const paidAmount = Number(amountItem?.Value ?? 0);
        const expectedAmount = Math.max(1, Math.round(existing.localAmount));
        if (paidAmount >= expectedAmount) {
          existing.status = 'confirmed';
          existing.providerTxId = safeString(receiptItem?.Value, 80);
          initiatedPayments.set(checkoutId, existing);
          initiatedPayments.set(existing.reference, existing);
          void sendTelegramMessage(
            [
              'PAYMENT CONFIRMED (M-PESA CALLBACK)',
              'Terralink Careers',
              '',
              `Reference: ${existing.reference}`,
              `M-Pesa Receipt: ${existing.providerTxId || 'N/A'}`,
              `Amount: KES ${paidAmount} (USD ${existing.usdAmount})`,
            ].join('\n')
          );
        }
      } else {
        existing.status = 'failed';
        initiatedPayments.set(checkoutId, existing);
        initiatedPayments.set(existing.reference, existing);
      }
    }

    res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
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

  // Always return JSON for unknown /api/* routes and API errors
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api')) {
      console.error('[API Error]', err.message);
      res.status(500).json({ error: 'Internal server error.' });
      return;
    }
    next(err);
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
    // External live sync is optional only; never blocks serving the pre-populated database
    if (!externalCache) {
      void fetchExternalOpportunities(true).catch((err) => {
        console.warn('[JobSync] Optional warm-up sync skipped:', err instanceof Error ? err.message : err);
      });
    }
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
