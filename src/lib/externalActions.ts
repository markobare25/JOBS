import { APP_CONSTANTS } from '../data/constants';

export function buildWhatsAppUrl(
  message = `Hello ${APP_CONSTANTS.APP_NAME}, I would like assistance with international jobs.`
): string {
  return `https://wa.me/${APP_CONSTANTS.CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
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
    `${APP_CONSTANTS.APP_NAME} — Explore verified international job opportunities & employer hiring.`,
    APP_CONSTANTS.SHARED_APP_URL,
    onCopied
  );
}

export function shareJob(title: string, company: string, country: string, onCopied?: (msg: string) => void): Promise<void> {
  return shareText(
    `${title} — ${APP_CONSTANTS.APP_NAME}`,
    `${title} at ${company} (${country}) on ${APP_CONSTANTS.APP_NAME}`,
    APP_CONSTANTS.SHARED_APP_URL,
    onCopied
  );
}
