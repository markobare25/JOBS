import crypto from 'node:crypto';

export const FEE_USD = 10;
export const FEE_KES_DEFAULT = 1295;

export function isOriginAllowed(req) {
  const origin = req.headers.origin;
  if (!origin) return req.headers['x-requested-with'] === 'fetch';
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const expectedHost = String(
      req.headers['x-forwarded-host'] || req.headers.host || ''
    )
      .split(',')[0]
      .trim()
      .toLowerCase();
    return Boolean(expectedHost) && originHost === expectedHost;
  } catch {
    return false;
  }
}

export function normalizeKenyanPhone(raw) {
  const digits = String(raw || '').replace(/[^0-9]/g, '');
  if (/^254[71]\d{8}$/.test(digits)) return digits;
  if (/^0[71]\d{8}$/.test(digits)) return `254${digits.slice(1)}`;
  if (/^[71]\d{8}$/.test(digits)) return `254${digits}`;
  return null;
}

export function safeText(value, maxLen = 180) {
  return String(value || '')
    .replace(/[\r\n\t]+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function timingSafeMatch(a, b) {
  const hashA = crypto.createHash('sha256').update(String(a)).digest();
  const hashB = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function getMpesaBaseUrl() {
  const env = String(process.env.MPESA_ENV || 'sandbox').trim().toLowerCase();
  return env === 'production'
    ? 'https://api.safaricom.co.ke'
    : 'https://sandbox.safaricom.co.ke';
}

export function getMpesaTimestamp() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return (
    now.getUTCFullYear().toString() +
    pad(now.getUTCMonth() + 1) +
    pad(now.getUTCDate()) +
    pad(now.getUTCHours()) +
    pad(now.getUTCMinutes()) +
    pad(now.getUTCSeconds())
  );
}

export function getFeeKes() {
  const raw = Number(process.env.MPESA_FEE_KES);
  if (Number.isFinite(raw) && raw >= 1 && raw <= 150000) return Math.round(raw);
  return FEE_KES_DEFAULT;
}

export async function sendTelegramAlert(text) {
  const token = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = (process.env.TELEGRAM_CHAT_ID || '').trim();
  if (!token || !chatId) {
    return { sent: false, reason: 'missing_env' };
  }
  const url = `https://api.telegram.org/bot${token}/sendMessage`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: String(text).slice(0, 3500),
      disable_web_page_preview: true,
    }),
  });
  if (!res.ok) {
    return { sent: false, reason: `telegram_http_${res.status}` };
  }
  return { sent: true };
}
