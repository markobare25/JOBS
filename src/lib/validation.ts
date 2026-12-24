/**
 * Client-side validation aligned verbatim with firebase-blueprint.json constraints.
 */
export function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && email.trim().length <= 160;
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^0-9]/g, '');
  return digits.length >= 7 && digits.length <= 15 && phone.trim().length <= 30;
}

export function isValidPassword(password: string): string | null {
  if (password.length < 8) return 'Password must be at least 8 characters long.';
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must include both letters and numbers.';
  }
  return null;
}

export function isSafeHttpUrl(url: string): boolean {
  if (!url.trim()) return true;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeDocId(raw: string): string {
  const clean = raw.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/-+/g, '-').slice(0, 120);
  return clean || `doc-${Date.now()}`;
}

export function makeUniqueId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return sanitizeDocId(`${prefix}-${Date.now().toString(36)}-${rand}`);
}

export function formatLocalCurrency(amount: number, currency: string): string {
  const zeroDecimals = currency === 'UGX' || currency === 'TZS' || currency === 'RWF';
  const formatted = amount.toLocaleString(undefined, {
    minimumFractionDigits: zeroDecimals ? 0 : 2,
    maximumFractionDigits: zeroDecimals ? 0 : 2,
  });
  const symbolMap: Record<string, string> = {
    KES: 'KSh',
    NGN: '₦',
    GHS: 'GH₵',
    UGX: 'UGX',
    TZS: 'TSh',
    ZAR: 'ZAR',
    ETB: 'ETB',
    RWF: 'RWF',
    ZMW: 'ZMW',
    XAF: 'FCFA',
    XOF: 'CFA',
    USD: '$',
    GBP: '£',
    EUR: '€',
    CAD: 'CAD $',
    AUD: 'AUD $',
    NZD: 'NZD $',
  };
  return `${symbolMap[currency] || currency} ${formatted}`;
}
