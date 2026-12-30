import type { JobAlertRecord, SavedOpportunity } from '../types/models';
import type { WhatsAppActionType } from './externalActions';

export interface ApplicantInfo {
  fullName: string;
  phoneNumber: string;
  email: string;
  country: string;
}

export interface LocalWhatsAppRequest {
  id: string;
  reference: string;
  action: WhatsAppActionType;
  opportunityId?: string;
  opportunityType: 'job' | 'scholarship' | 'general';
  title: string;
  organization: string;
  destinationCountry: string;
  applicantName: string;
  applicantPhone: string;
  applicantEmail: string;
  applicantCountry: string;
  feeAccepted?: boolean;
  agencyFeeUsd?: number;
  agencyFeeLocal?: string;
  currencyCode?: string;
  whatsappUrl: string;
  submittedAtIso: string;
}

const KEYS = {
  APPLICANT: 'ts_open_applicant_v2',
  SAVED: 'ts_open_saved_v1',
  REQUESTS: 'ts_open_requests_v2',
  ALERTS: 'ts_open_alerts_v1',
} as const;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Gracefully ignore storage quota / private mode failures.
  }
}

export function loadSavedApplicant(): ApplicantInfo | null {
  return readJson<ApplicantInfo | null>(KEYS.APPLICANT, null);
}

export function saveApplicantInfo(info: ApplicantInfo): void {
  writeJson(KEYS.APPLICANT, info);
}

export function loadLocalSaved(): SavedOpportunity[] {
  return readJson<SavedOpportunity[]>(KEYS.SAVED, []);
}

export function saveLocalSaved(items: SavedOpportunity[]): void {
  writeJson(KEYS.SAVED, items);
}

export function loadLocalRequests(): LocalWhatsAppRequest[] {
  return readJson<LocalWhatsAppRequest[]>(KEYS.REQUESTS, []);
}

export function saveLocalRequests(items: LocalWhatsAppRequest[]): void {
  writeJson(KEYS.REQUESTS, items);
}

export function loadLocalAlerts(): JobAlertRecord[] {
  return readJson<JobAlertRecord[]>(KEYS.ALERTS, []);
}

export function saveLocalAlerts(items: JobAlertRecord[]): void {
  writeJson(KEYS.ALERTS, items);
}

export function createReferenceCode(prefix = 'TS'): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${out}`;
}
