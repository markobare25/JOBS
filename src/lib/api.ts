import { doc, getDoc } from 'firebase/firestore';
import type { CompanyDirectoryRecord, JobRecord } from '../types';
import { db } from './firebase';
import {
  convertUsdAmount,
  DEFAULT_FALLBACK_RATES,
  ExchangeRateSource,
  getPaymentCountryConfig,
  loadCachedFxFromStorage,
  saveCachedFxToStorage,
} from './exchangeRates';

/**
 * Safely fetches JSON from API endpoints without crashing on plain-text or HTML error pages
 * (e.g. "Too Many Requests", "The page could not be found", or Vercel 404/500 pages).
 */
async function safeFetchJson<T>(url: string, init?: RequestInit, fallbackError = 'Request failed.'): Promise<{ ok: boolean; status: number; data: T | null; error?: string }> {
  try {
    const res = await fetch(url, init);
    const contentType = res.headers.get('content-type') || '';
    const text = await res.text();
    const looksLikeHtml = contentType.includes('text/html') || text.trim().startsWith('<');
    if (looksLikeHtml) {
      return { ok: false, status: res.status, data: null, error: fallbackError };
    }
    let parsed: unknown = null;
    if (text.trim().length > 0) {
      try {
        parsed = JSON.parse(text);
      } catch {
        return { ok: false, status: res.status, data: null, error: fallbackError };
      }
    }
    if (!res.ok) {
      const msg =
        parsed && typeof parsed === 'object' && 'error' in parsed && typeof (parsed as { error?: unknown }).error === 'string'
          ? (parsed as { error: string }).error
          : fallbackError;
      return { ok: false, status: res.status, data: parsed as T | null, error: msg };
    }
    return { ok: true, status: res.status, data: parsed as T };
  } catch {
    return { ok: false, status: 0, data: null, error: fallbackError };
  }
}

export interface ExchangeRateResponse {
  base: string;
  usdAmount: number;
  provider: string;
  source?: ExchangeRateSource;
  updatedAt: string;
  rates: Record<string, number>;
  selected: {
    country: string;
    currency: string;
    rate: number;
    localAmount: number;
    feeExempt?: boolean;
  } | null;
}

export interface PaymentProviderConfig {
  flutterwaveConfigured: boolean;
  mpesaConfigured: boolean;
  webhookConfigured: boolean;
  mpesaCallbackConfigured?: boolean;
  mpesaEnvironment: 'sandbox' | 'production';
  defaultFeeUsd?: number;
}

export interface InitiatedPaymentPayload {
  status: 'redirect_required' | 'stk_push_sent' | 'provider_not_configured' | string;
  message?: string;
  paymentLink?: string;
  checkoutRequestId?: string;
  duplicatePrevented?: boolean;
  transaction: {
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
  };
}

export interface ExternalSourceStatus {
  name: string;
  ok: boolean;
  count: number;
  note?: string;
  requiresKey?: boolean;
}

export interface ExternalOpportunitiesResponse {
  jobs: JobRecord[];
  filteredTotal?: number;
  page?: number;
  pageSize?: number;
  totalPages?: number;
  totalActiveJobs?: number;
  totalVisaSponsored?: number;
  totalCountries?: number;
  connectedSourcesCount?: number;
  totalCompanies?: number;
  companies: CompanyDirectoryRecord[];
  sources: ExternalSourceStatus[];
  lastVerifiedAt: string;
}

export interface OpportunitySummaryResponse {
  totalActiveJobs: number;
  totalVisaSponsored: number;
  totalCompanies: number;
  totalCountries: number;
  connectedSourcesCount: number;
  sources: ExternalSourceStatus[];
  lastVerifiedAt: string;
  syncDurationMs: number;
  sections: {
    visaSponsorship: JobRecord[];
    latest: JobRecord[];
    nearYou: JobRecord[];
    remote: JobRecord[];
    healthcare: JobRecord[];
    engineering: JobRecord[];
    technology: JobRecord[];
    hospitality: JobRecord[];
    entryLevel: JobRecord[];
  };
}

export async function fetchOpportunitySummary(): Promise<OpportunitySummaryResponse> {
  const result = await safeFetchJson<OpportunitySummaryResponse>(
    '/api/opportunities/summary',
    undefined,
    'Could not load opportunity summary.'
  );
  if (!result.ok || !result.data) {
    throw new Error(result.error || 'Could not load opportunity summary.');
  }
  return result.data;
}

export async function triggerOpportunitySync(): Promise<{
  ok: boolean;
  cached?: boolean;
  totalActiveJobs: number;
  totalVisaSponsored: number;
  connectedSourcesCount: number;
  sources: ExternalSourceStatus[];
  lastVerifiedAt: string;
}> {
  const result = await safeFetchJson<{
    ok: boolean;
    cached?: boolean;
    totalActiveJobs: number;
    totalVisaSponsored: number;
    connectedSourcesCount: number;
    sources: ExternalSourceStatus[];
    lastVerifiedAt: string;
  }>('/api/opportunities/sync', { method: 'POST' }, 'Could not synchronize job feeds.');
  if (!result.ok || !result.data) {
    throw new Error(result.error || 'Could not synchronize job feeds.');
  }
  return result.data;
}

export async function fetchExternalOpportunities(params?: {
  q?: string;
  country?: string;
  city?: string;
  industry?: string;
  category?: string;
  experience?: string;
  employmentType?: string;
  workMode?: string;
  minSalary?: string;
  visaSponsorship?: boolean;
  internships?: boolean;
  sort?: 'newest' | 'salary_high' | 'salary_low';
  page?: number;
  pageSize?: number;
}): Promise<ExternalOpportunitiesResponse> {
  const sp = new URLSearchParams();
  if (params?.q) sp.set('q', params.q);
  if (params?.country && params.country !== 'All') sp.set('country', params.country);
  if (params?.city) sp.set('city', params.city);
  if (params?.industry && params.industry !== 'All') sp.set('industry', params.industry);
  if (params?.category && params.category !== 'All') sp.set('category', params.category);
  if (params?.experience && params.experience !== 'All') sp.set('experience', params.experience);
  if (params?.employmentType && params.employmentType !== 'All') sp.set('employmentType', params.employmentType);
  if (params?.workMode && params.workMode !== 'All') sp.set('workMode', params.workMode);
  if (params?.minSalary) sp.set('minSalary', params.minSalary);
  if (params?.visaSponsorship) sp.set('visaSponsorship', 'true');
  if (params?.internships) sp.set('internships', 'true');
  if (params?.sort) sp.set('sort', params.sort);
  if (params?.page) sp.set('page', String(params.page));
  if (params?.pageSize) sp.set('pageSize', String(params.pageSize));
  const query = sp.toString();
  const result = await safeFetchJson<ExternalOpportunitiesResponse>(
    `/api/opportunities/search${query ? `?${query}` : ''}`,
    undefined,
    'Could not load international opportunities.'
  );
  if (!result.ok || !result.data) {
    throw new Error(result.error || 'Could not load international opportunities.');
  }
  return result.data;
}

export async function reportSuspiciousListing(payload: {
  opportunityId: string;
  opportunityTitle: string;
  sourceName?: string;
  reason: string;
  details?: string;
  reporterEmail?: string;
}): Promise<{ ok: boolean; reportRef: string; telegramSent: boolean }> {
  const result = await safeFetchJson<{ ok: boolean; reportRef: string; telegramSent: boolean }>(
    '/api/opportunities/report',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    'Could not submit report.'
  );
  if (!result.ok || !result.data) {
    throw new Error(result.error || 'Could not submit report.');
  }
  return result.data;
}

export async function fetchExchangeRates(
  country: string,
  usdAmount = 10,
  forceRefresh = false
): Promise<ExchangeRateResponse> {
  const countryCfg = getPaymentCountryConfig(country);
  const currency = countryCfg.currency;
  const buildResponse = (
    rates: Record<string, number>,
    provider: string,
    source: ExchangeRateSource,
    updatedAt: string
  ): ExchangeRateResponse => {
    const rate =
      typeof rates[currency] === 'number' && Number.isFinite(rates[currency]) && rates[currency] > 0
        ? rates[currency]
        : DEFAULT_FALLBACK_RATES[currency] ?? 1;
    const localAmount = convertUsdAmount(usdAmount, currency, rate);
    return {
      base: 'USD',
      usdAmount,
      provider,
      source,
      updatedAt,
      rates,
      selected: {
        country: countryCfg.name,
        currency,
        rate,
        localAmount,
      },
    };
  };

  // Tier 1: Backend multi-provider exchange rate endpoint
  const params = new URLSearchParams({
    country: countryCfg.name,
    usd: String(usdAmount),
  });
  if (forceRefresh) params.set('refresh', 'true');

  const apiResult = await safeFetchJson<ExchangeRateResponse>(
    `/api/exchange-rates?${params.toString()}`,
    undefined,
    ''
  );
  if (apiResult.ok && apiResult.data?.rates && Object.keys(apiResult.data.rates).length > 0) {
    const source: ExchangeRateSource = apiResult.data.source || 'live';
    saveCachedFxToStorage({
      base: 'USD',
      provider: apiResult.data.provider || 'exchange-rate-api',
      source,
      updatedAt: apiResult.data.updatedAt || new Date().toISOString(),
      rates: apiResult.data.rates,
    });
    return buildResponse(
      apiResult.data.rates,
      apiResult.data.provider || 'exchange-rate-api',
      source,
      apiResult.data.updatedAt || new Date().toISOString()
    );
  }

  // Tier 2: Firestore cached or admin-maintained rates (exchange_rates/latest)
  try {
    const snap = await getDoc(doc(db, 'exchange_rates', 'latest'));
    if (snap.exists()) {
      const data = snap.data() as { rates?: Record<string, number>; provider?: string; updatedAt?: string };
      if (data.rates && typeof data.rates === 'object') {
        const updatedAt = data.updatedAt || new Date().toISOString();
        saveCachedFxToStorage({
          base: 'USD',
          provider: data.provider || 'Firestore Cache',
          source: 'firestore',
          updatedAt,
          rates: data.rates,
        });
        return buildResponse(data.rates, data.provider || 'Firestore Cache', 'firestore', updatedAt);
      }
    }
  } catch {
    // Continue to browser cache & fallback
  }

  // Tier 3: Browser localStorage last retrieved rates
  const cached = loadCachedFxFromStorage();
  if (cached && cached.rates && Object.keys(cached.rates).length > 0) {
    return buildResponse(cached.rates, cached.provider, 'cached', cached.updatedAt);
  }

  // Tier 4: Admin fallback doc in Firestore, then baseline fallback table
  try {
    const fallbackSnap = await getDoc(doc(db, 'exchange_rates', 'fallback'));
    if (fallbackSnap.exists()) {
      const data = fallbackSnap.data() as { rates?: Record<string, number>; updatedAt?: string };
      if (data.rates && typeof data.rates === 'object') {
        return buildResponse(
          { ...DEFAULT_FALLBACK_RATES, ...data.rates },
          'Admin Fallback Table',
          'fallback',
          data.updatedAt || new Date().toISOString()
        );
      }
    }
  } catch {
    // Fall through to baseline constants
  }

  return buildResponse(
    DEFAULT_FALLBACK_RATES,
    'Standard Fallback Rates',
    'fallback',
    new Date().toISOString()
  );
}

export async function fetchPaymentConfig(): Promise<PaymentProviderConfig> {
  const result = await safeFetchJson<PaymentProviderConfig>('/api/payments/config');
  if (!result.ok || !result.data) {
    return {
      flutterwaveConfigured: false,
      mpesaConfigured: false,
      webhookConfigured: false,
      mpesaEnvironment: 'sandbox',
      defaultFeeUsd: 10,
    };
  }
  return result.data;
}

export async function initiateServerPayment(payload: {
  userId: string;
  userEmail: string;
  userName: string;
  country: string;
  method: string;
  phone?: string;
  usdAmount: number;
  role?: string;
  idempotencyKey?: string;
}): Promise<InitiatedPaymentPayload> {
  const result = await safeFetchJson<InitiatedPaymentPayload>(
    '/api/payments/initiate',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    'Could not start payment request.'
  );
  if (!result.data && !result.ok) {
    throw new Error(result.error || 'Could not start payment request.');
  }
  if (result.status !== 202 && !result.ok) {
    throw new Error(result.error || 'Could not start payment request.');
  }
  return result.data as InitiatedPaymentPayload;
}

export async function verifyServerPayment(reference: string, transactionId?: string): Promise<{
  verified: boolean;
  status: 'confirmed' | 'pending' | 'failed';
  message?: string;
  providerTxId?: string;
  receiptSignature?: string;
}> {
  const result = await safeFetchJson<{
    verified: boolean;
    status: 'confirmed' | 'pending' | 'failed';
    message?: string;
    providerTxId?: string;
    receiptSignature?: string;
  }>(
    '/api/payments/verify',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reference, transactionId }),
    },
    'Could not verify payment status.'
  );
  if (!result.ok || !result.data) {
    throw new Error(result.error || 'Could not verify payment status.');
  }
  return result.data;
}

export type TelegramEventType =
  | 'registration'
  | 'profile_completed'
  | 'profile_updated'
  | 'cv_uploaded'
  | 'employer_registered'
  | 'company_verification_submitted'
  | 'job_submitted'
  | 'application_received'
  | 'payment_confirmed';

export async function notifyTelegramApplicant(payload: {
  eventType: TelegramEventType;
  applicantId: string;
  fullName: string;
  companyName?: string;
  country: string;
  phone?: string;
  email: string;
  website?: string;
  registrationNumber?: string;
  businessLicenseNumber?: string;
  jobId?: string;
  jobTitle?: string;
  preferredJob?: string;
  education?: string;
  experience?: string;
  qualifications?: string;
  profileStatus?: 'Completed' | 'Pending';
  cvUpdated?: boolean;
  privacyConsent: boolean;
  dedupeKey?: string;
}): Promise<{ sent: boolean; duplicatePrevented?: boolean; reason?: string }> {
  try {
    const res = await fetch('/api/telegram/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      return { sent: false, reason: `http_${res.status}` };
    }
    return (await res.json()) as { sent: boolean; duplicatePrevented?: boolean; reason?: string };
  } catch {
    return { sent: false, reason: 'network_error' };
  }
}

export async function submitVacancyEnquiry(payload: {
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  destinationCountry: string;
  roleTitle: string;
  vacancies: string;
  notes: string;
}): Promise<{ ok: boolean; telegramSent: boolean; reference: string }> {
  const res = await fetch('/api/telegram/vacancy-enquiry', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Could not send enquiry.');
  }
  return data;
}

export async function fetchOwnerVerifyPreview(type: string, id: string, token: string): Promise<{
  valid: boolean;
  type: 'employer' | 'job';
  id: string;
  item: {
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
  } | null;
  ownerKeyConfigured: boolean;
}> {
  const sp = new URLSearchParams({ type, id, token });
  const res = await fetch(`/api/owner/verify-preview?${sp.toString()}`);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Invalid verification link.');
  }
  return data;
}

export async function submitOwnerVerifyDecision(payload: {
  type: 'employer' | 'job';
  id: string;
  token?: string;
  passcode?: string;
  decision: 'approved' | 'rejected';
  reviewerNotes?: string;
}): Promise<{ ok: boolean; status: 'approved' | 'rejected' }> {
  const res = await fetch('/api/owner/verify-decision', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Could not save verification decision.');
  }
  return data;
}
