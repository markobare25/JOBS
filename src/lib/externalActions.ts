export type WhatsAppActionType = 'More Details' | 'Apply Now' | 'Pay Now';

export interface WhatsAppActionContext {
  action: WhatsAppActionType;
  opportunityType?: 'job' | 'scholarship' | 'general';
  opportunityId?: string;
  title?: string;
  organization?: string;
  country?: string;
  salaryOrFunding?: string;
}

import { APP_CONSTANTS } from '../data/constants';

export function buildWhatsAppUrl(
  message = `Hello ${APP_CONSTANTS.APP_NAME}, I would like assistance with international jobs.`
): string {
  return `https://wa.me/${APP_CONSTANTS.CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/**
 * Triggers a new tab via an anchor click rather than window.open to reduce popup blocking.
 */
export function openExternalUrl(url: string): void {
  if (typeof document === 'undefined') return;
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Formats a clean WhatsApp click-to-chat message clearly identifying
 * which action initiated the request (More Details, Apply Now, or Pay Now)
 * along with the four customer information fields.
 */
export function formatWhatsAppActionMessage(params: {
  reference: string;
  action: WhatsAppActionType;
  fullName: string;
  phoneNumber: string;
  email: string;
  country: string;
  opportunityType?: 'job' | 'scholarship' | 'general';
  title?: string;
  organization?: string;
  destinationCountry?: string;
  salaryOrFunding?: string;
  feeAccepted?: boolean;
  agencyFeeUsd?: number;
  agencyFeeLocalFormatted?: string;
  currencyCode?: string;
}): string {
  const submissionLabel =
    params.opportunityType === 'scholarship'
      ? 'Scholarship Application Submission'
      : params.opportunityType === 'general' && params.title?.toLowerCase().includes('visa')
        ? 'Visa Application Submission'
        : params.title
          ? 'Job Application Submission'
          : `${params.action} Request`;
  const lines = [
    `*${APP_CONSTANTS.APP_NAME} — ${submissionLabel}*`,
    `Reference: ${params.reference}`,
  ];

  if (params.title) {
    lines.push('');
    lines.push('*Opportunity*');
    lines.push(`• Title: ${params.title}`);
    if (params.organization) lines.push(`• Organization: ${params.organization}`);
    if (params.destinationCountry) lines.push(`• Location: ${params.destinationCountry}`);
    if (params.salaryOrFunding) lines.push(`• Package: ${params.salaryOrFunding}`);
  }

  lines.push(
    '',
    '*Applicant Details*',
    `• Full Name: ${params.fullName}`,
    `• Phone Number: ${params.phoneNumber}`,
    `• Email Address: ${params.email}`,
    `• Country: ${params.country}`
  );

  if (params.feeAccepted && params.agencyFeeUsd) {
    const currencyPart =
      params.agencyFeeLocalFormatted && params.currencyCode && params.currencyCode !== 'USD'
        ? ` (approx. ${params.agencyFeeLocalFormatted} in ${params.country} currency)`
        : '';
    lines.push(
      '',
      '*Agency Fee & Terms Acceptance*',
      `• Terms & Conditions: Accepted`,
      `• Agency Fee Accepted: USD ${params.agencyFeeUsd.toFixed(2)}${currencyPart}`,
      `I have read and accepted the Terms & Conditions and agree to pay the USD ${params.agencyFeeUsd.toFixed(2)}${currencyPart} agency fee.`
    );
  }

  lines.push('');
  lines.push('Please assist me with the next steps and payment instructions.');

  return lines.join('\n');
}

export function formatWhatsAppHiringMessage(params: {
  reference: string;
  companyName: string;
  contactName: string;
  email: string;
  phone?: string | null;
  destinationCountry?: string | null;
  roleTitle: string;
  vacancies: number;
  notes?: string | null;
}): string {
  const lines = [
    `*${APP_CONSTANTS.APP_NAME} — Employer Hiring Enquiry*`,
    `Reference: ${params.reference}`,
    '',
    `• Company: ${params.companyName}`,
    `• Contact Name: ${params.contactName}`,
    `• Email: ${params.email}`,
    params.phone ? `• Phone: ${params.phone}` : null,
    params.destinationCountry ? `• Destination: ${params.destinationCountry}` : null,
    `• Role Title: ${params.roleTitle}`,
    `• Vacancies: ${params.vacancies}`,
    params.notes ? `• Notes: ${params.notes}` : null,
  ].filter(Boolean);
  return lines.join('\n');
}

export function formatWhatsAppReportMessage(params: {
  title: string;
  reason: string;
  details?: string;
}): string {
  return [
    `*${APP_CONSTANTS.APP_NAME} — Listing Report*`,
    '',
    `• Listing: ${params.title}`,
    `• Reason: ${params.reason}`,
    params.details ? `• Details: ${params.details}` : null,
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildEmailUrl(
  subject = `${APP_CONSTANTS.APP_NAME} – Enquiry`,
  body = `Hello ${APP_CONSTANTS.APP_NAME} team,\n\n`
): string {
  return `mailto:${APP_CONSTANTS.CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildTelegramUrl(): string {
  return APP_CONSTANTS.CONTACT_TELEGRAM_URL;
}

export async function shareText(
  title: string,
  text: string,
  url: string = APP_CONSTANTS.SHARED_APP_URL,
  onCopied?: (msg: string) => void
): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({ title, text, url });
      return;
    } catch {
      // Fall through to clipboard copy if dismissed or unsupported
    }
  }
  try {
    await navigator.clipboard.writeText(`${text}\n${url}`);
    onCopied?.('Link copied to clipboard.');
  } catch {
    onCopied?.(url);
  }
}

export function shareApp(onCopied?: (msg: string) => void): Promise<void> {
  return shareText(
    APP_CONSTANTS.APP_NAME,
    `${APP_CONSTANTS.APP_NAME} — Browse international job opportunities, scholarships, and visa guidance.`,
    APP_CONSTANTS.SHARED_APP_URL,
    onCopied
  );
}

export function shareJob(
  title: string,
  company: string,
  country: string,
  onCopied?: (msg: string) => void
): Promise<void> {
  return shareText(
    `${title} — ${APP_CONSTANTS.APP_NAME}`,
    `${title} at ${company} (${country}) on ${APP_CONSTANTS.APP_NAME}`,
    APP_CONSTANTS.SHARED_APP_URL,
    onCopied
  );
}
