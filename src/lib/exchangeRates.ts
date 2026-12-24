export type ExchangeRateSource = 'live' | 'cached' | 'firestore' | 'fallback';

export interface PaymentCountryConfig {
  name: string;
  flag: string;
  callingCode: string;
  currency: string;
  currencySymbol: string;
  region: 'Africa' | 'Europe' | 'North America' | 'Middle East' | 'Asia-Pacific';
  defaultMethods: {
    id: string;
    label: string;
    provider: 'mpesa' | 'flutterwave';
    requiresPhone: boolean;
  }[];
}

export const PAYMENT_COUNTRIES: PaymentCountryConfig[] = [
  // East, West, Central & Southern Africa
  {
    name: 'Kenya',
    flag: '🇰🇪',
    callingCode: '+254',
    currency: 'KES',
    currencySymbol: 'KES',
    region: 'Africa',
    defaultMethods: [
      { id: 'M-Pesa STK Push', label: 'M-Pesa STK Push', provider: 'mpesa', requiresPhone: true },
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'Uganda',
    flag: '🇺🇬',
    callingCode: '+256',
    currency: 'UGX',
    currencySymbol: 'UGX',
    region: 'Africa',
    defaultMethods: [
      { id: 'MTN / Airtel Mobile Money', label: 'Mobile Money (MTN / Airtel)', provider: 'flutterwave', requiresPhone: true },
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'Tanzania',
    flag: '🇹🇿',
    callingCode: '+255',
    currency: 'TZS',
    currencySymbol: 'TZS',
    region: 'Africa',
    defaultMethods: [
      { id: 'M-Pesa / Tigo Pesa', label: 'Mobile Money (M-Pesa / Tigo Pesa)', provider: 'flutterwave', requiresPhone: true },
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'Nigeria',
    flag: '🇳🇬',
    callingCode: '+234',
    currency: 'NGN',
    currencySymbol: 'NGN',
    region: 'Africa',
    defaultMethods: [
      { id: 'Bank Transfer', label: 'Bank Transfer', provider: 'flutterwave', requiresPhone: false },
      { id: 'Mobile Money', label: 'Mobile Money', provider: 'flutterwave', requiresPhone: true },
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'Ghana',
    flag: '🇬🇭',
    callingCode: '+233',
    currency: 'GHS',
    currencySymbol: 'GHS',
    region: 'Africa',
    defaultMethods: [
      { id: 'MTN / Vodafone Mobile Money', label: 'Mobile Money (MTN / Telecel)', provider: 'flutterwave', requiresPhone: true },
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'South Africa',
    flag: '🇿🇦',
    callingCode: '+27',
    currency: 'ZAR',
    currencySymbol: 'ZAR',
    region: 'Africa',
    defaultMethods: [
      { id: 'EFT / Instant Bank', label: 'Instant Bank / EFT', provider: 'flutterwave', requiresPhone: false },
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'Rwanda',
    flag: '🇷🇼',
    callingCode: '+250',
    currency: 'RWF',
    currencySymbol: 'RWF',
    region: 'Africa',
    defaultMethods: [
      { id: 'MTN MoMo', label: 'Mobile Money (MTN MoMo)', provider: 'flutterwave', requiresPhone: true },
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'Ethiopia',
    flag: '🇪🇹',
    callingCode: '+251',
    currency: 'ETB',
    currencySymbol: 'ETB',
    region: 'Africa',
    defaultMethods: [
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
      { id: 'Mobile Money', label: 'Mobile Money', provider: 'flutterwave', requiresPhone: true },
    ],
  },
  {
    name: 'Zambia',
    flag: '🇿🇲',
    callingCode: '+260',
    currency: 'ZMW',
    currencySymbol: 'ZMW',
    region: 'Africa',
    defaultMethods: [
      { id: 'Airtel / MTN Mobile Money', label: 'Mobile Money (Airtel / MTN)', provider: 'flutterwave', requiresPhone: true },
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'Zimbabwe',
    flag: '🇿🇼',
    callingCode: '+263',
    currency: 'USD',
    currencySymbol: 'USD',
    region: 'Africa',
    defaultMethods: [
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
      { id: 'EcoCash (USD)', label: 'EcoCash (USD)', provider: 'flutterwave', requiresPhone: true },
    ],
  },
  {
    name: 'Cameroon',
    flag: '🇨🇲',
    callingCode: '+237',
    currency: 'XAF',
    currencySymbol: 'XAF',
    region: 'Africa',
    defaultMethods: [
      { id: 'Mobile Money', label: 'Mobile Money', provider: 'flutterwave', requiresPhone: true },
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'Senegal',
    flag: '🇸🇳',
    callingCode: '+221',
    currency: 'XOF',
    currencySymbol: 'XOF',
    region: 'Africa',
    defaultMethods: [
      { id: 'Orange Money / Wave', label: 'Mobile Money (Orange / Wave)', provider: 'flutterwave', requiresPhone: true },
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: "Côte d'Ivoire",
    flag: '🇨🇮',
    callingCode: '+225',
    currency: 'XOF',
    currencySymbol: 'XOF',
    region: 'Africa',
    defaultMethods: [
      { id: 'Orange / MTN Money', label: 'Mobile Money (Orange / MTN)', provider: 'flutterwave', requiresPhone: true },
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'Egypt',
    flag: '🇪🇬',
    callingCode: '+20',
    currency: 'EGP',
    currencySymbol: 'EGP',
    region: 'Africa',
    defaultMethods: [
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'Morocco',
    flag: '🇲🇦',
    callingCode: '+212',
    currency: 'MAD',
    currencySymbol: 'MAD',
    region: 'Africa',
    defaultMethods: [
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'Botswana',
    flag: '🇧🇼',
    callingCode: '+267',
    currency: 'BWP',
    currencySymbol: 'BWP',
    region: 'Africa',
    defaultMethods: [
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  // Europe
  {
    name: 'United Kingdom',
    flag: '🇬🇧',
    callingCode: '+44',
    currency: 'GBP',
    currencySymbol: 'GBP',
    region: 'Europe',
    defaultMethods: [
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'Germany',
    flag: '🇩🇪',
    callingCode: '+49',
    currency: 'EUR',
    currencySymbol: 'EUR',
    region: 'Europe',
    defaultMethods: [
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'Ireland',
    flag: '🇮🇪',
    callingCode: '+353',
    currency: 'EUR',
    currencySymbol: 'EUR',
    region: 'Europe',
    defaultMethods: [
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'Netherlands',
    flag: '🇳🇱',
    callingCode: '+31',
    currency: 'EUR',
    currencySymbol: 'EUR',
    region: 'Europe',
    defaultMethods: [
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'France',
    flag: '🇫🇷',
    callingCode: '+33',
    currency: 'EUR',
    currencySymbol: 'EUR',
    region: 'Europe',
    defaultMethods: [
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'Sweden',
    flag: '🇸🇪',
    callingCode: '+46',
    currency: 'SEK',
    currencySymbol: 'SEK',
    region: 'Europe',
    defaultMethods: [
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'Switzerland',
    flag: '🇨🇭',
    callingCode: '+41',
    currency: 'CHF',
    currencySymbol: 'CHF',
    region: 'Europe',
    defaultMethods: [
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  // North America
  {
    name: 'United States',
    flag: '🇺🇸',
    callingCode: '+1',
    currency: 'USD',
    currencySymbol: 'USD',
    region: 'North America',
    defaultMethods: [
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'Canada',
    flag: '🇨🇦',
    callingCode: '+1',
    currency: 'CAD',
    currencySymbol: 'CAD',
    region: 'North America',
    defaultMethods: [
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  // Middle East
  {
    name: 'United Arab Emirates',
    flag: '🇦🇪',
    callingCode: '+971',
    currency: 'AED',
    currencySymbol: 'AED',
    region: 'Middle East',
    defaultMethods: [
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'Saudi Arabia',
    flag: '🇸🇦',
    callingCode: '+966',
    currency: 'SAR',
    currencySymbol: 'SAR',
    region: 'Middle East',
    defaultMethods: [
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'Qatar',
    flag: '🇶🇦',
    callingCode: '+974',
    currency: 'QAR',
    currencySymbol: 'QAR',
    region: 'Middle East',
    defaultMethods: [
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'Kuwait',
    flag: '🇰🇼',
    callingCode: '+965',
    currency: 'KWD',
    currencySymbol: 'KWD',
    region: 'Middle East',
    defaultMethods: [
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  // Asia-Pacific
  {
    name: 'Australia',
    flag: '🇦🇺',
    callingCode: '+61',
    currency: 'AUD',
    currencySymbol: 'AUD',
    region: 'Asia-Pacific',
    defaultMethods: [
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'New Zealand',
    flag: '🇳🇿',
    callingCode: '+64',
    currency: 'NZD',
    currencySymbol: 'NZD',
    region: 'Asia-Pacific',
    defaultMethods: [
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'Singapore',
    flag: '🇸🇬',
    callingCode: '+65',
    currency: 'SGD',
    currencySymbol: 'SGD',
    region: 'Asia-Pacific',
    defaultMethods: [
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
  {
    name: 'India',
    flag: '🇮🇳',
    callingCode: '+91',
    currency: 'INR',
    currencySymbol: 'INR',
    region: 'Asia-Pacific',
    defaultMethods: [
      { id: 'Visa / Mastercard', label: 'Card (Visa / Mastercard)', provider: 'flutterwave', requiresPhone: false },
    ],
  },
];

export const DEFAULT_FALLBACK_RATES: Record<string, number> = {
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

export const ZERO_DECIMAL_CURRENCIES = new Set(['UGX', 'TZS', 'RWF', 'JPY', 'XAF', 'XOF']);
export const THREE_DECIMAL_CURRENCIES = new Set(['KWD', 'BHD', 'OMR']);

export function getCurrencyDecimals(currency: string): number {
  const code = currency.toUpperCase();
  if (ZERO_DECIMAL_CURRENCIES.has(code)) return 0;
  if (THREE_DECIMAL_CURRENCIES.has(code)) return 3;
  return 2;
}

export function convertUsdAmount(usdAmount: number, currency: string, rate: number): number {
  const safeRate = Number.isFinite(rate) && rate > 0 ? rate : DEFAULT_FALLBACK_RATES[currency.toUpperCase()] ?? 1;
  const decimals = getCurrencyDecimals(currency);
  return Number((usdAmount * safeRate).toFixed(decimals));
}

export function formatAmountWithCode(amount: number, currency: string): string {
  const code = currency.toUpperCase();
  const decimals = getCurrencyDecimals(code);
  const formatted = amount.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${code} ${formatted}`;
}

export function getPaymentCountryConfig(countryName: string): PaymentCountryConfig {
  const normalized = countryName.trim().toLowerCase();
  const alias = normalized === 'uae' ? 'united arab emirates' : normalized;
  return (
    PAYMENT_COUNTRIES.find((c) => c.name.toLowerCase() === alias) ||
    PAYMENT_COUNTRIES[0]
  );
}

export function formatRateDate(value: string | undefined): string {
  if (!value) return 'Recently updated';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export interface CachedClientRates {
  base: string;
  provider: string;
  source: ExchangeRateSource;
  updatedAt: string;
  savedAtMs: number;
  rates: Record<string, number>;
}

const FX_STORAGE_KEY = 'terralink_fx_cache_v1';

export function loadCachedFxFromStorage(): CachedClientRates | null {
  try {
    const raw = window.localStorage.getItem(FX_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedClientRates>;
    if (!parsed.rates || typeof parsed.rates !== 'object') return null;
    return {
      base: 'USD',
      provider: typeof parsed.provider === 'string' ? parsed.provider : 'Cached Rates',
      source: 'cached',
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      savedAtMs: typeof parsed.savedAtMs === 'number' ? parsed.savedAtMs : Date.now(),
      rates: parsed.rates,
    };
  } catch {
    return null;
  }
}

export function saveCachedFxToStorage(data: Omit<CachedClientRates, 'savedAtMs'>): void {
  try {
    window.localStorage.setItem(
      FX_STORAGE_KEY,
      JSON.stringify({
        ...data,
        savedAtMs: Date.now(),
      })
    );
  } catch {
    // Non-fatal storage error
  }
}

export function isValidKenyanPhone(phone: string): { valid: boolean; normalized: string } {
  const digits = phone.replace(/[^0-9]/g, '');
  if (/^254[71]\d{8}$/.test(digits)) {
    return { valid: true, normalized: digits };
  }
  if (/^0[71]\d{8}$/.test(digits)) {
    return { valid: true, normalized: `254${digits.slice(1)}` };
  }
  if (/^[71]\d{8}$/.test(digits)) {
    return { valid: true, normalized: `254${digits}` };
  }
  return { valid: false, normalized: digits };
}
