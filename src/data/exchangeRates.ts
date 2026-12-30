import type { PaymentCountryConfig } from '../types/models';

export const PAYMENT_COUNTRIES: PaymentCountryConfig[] = [
  // Africa
  { name: 'Kenya', flag: '🇰🇪', callingCode: '+254', currency: 'KES', region: 'Africa', methods: ['M-Pesa STK Push', 'Card (Visa / Mastercard)'] },
  { name: 'Uganda', flag: '🇺🇬', callingCode: '+256', currency: 'UGX', region: 'Africa', methods: ['Mobile Money (MTN / Airtel)', 'Card (Visa / Mastercard)'] },
  { name: 'Tanzania', flag: '🇹🇿', callingCode: '+255', currency: 'TZS', region: 'Africa', methods: ['Mobile Money (M-Pesa / Tigo Pesa)', 'Card (Visa / Mastercard)'] },
  { name: 'Nigeria', flag: '🇳🇬', callingCode: '+234', currency: 'NGN', region: 'Africa', methods: ['Bank Transfer', 'Mobile Money', 'Card (Visa / Mastercard)'] },
  { name: 'Ghana', flag: '🇬🇭', callingCode: '+233', currency: 'GHS', region: 'Africa', methods: ['Mobile Money (MTN / Telecel)', 'Card (Visa / Mastercard)'] },
  { name: 'South Africa', flag: '🇿🇦', callingCode: '+27', currency: 'ZAR', region: 'Africa', methods: ['Instant Bank / EFT', 'Card (Visa / Mastercard)'] },
  { name: 'Rwanda', flag: '🇷🇼', callingCode: '+250', currency: 'RWF', region: 'Africa', methods: ['Mobile Money (MTN MoMo)', 'Card (Visa / Mastercard)'] },
  { name: 'Ethiopia', flag: '🇪🇹', callingCode: '+251', currency: 'ETB', region: 'Africa', methods: ['Card (Visa / Mastercard)', 'Mobile Money'] },
  { name: 'Zambia', flag: '🇿🇲', callingCode: '+260', currency: 'ZMW', region: 'Africa', methods: ['Mobile Money (Airtel / MTN)', 'Card (Visa / Mastercard)'] },
  { name: 'Zimbabwe', flag: '🇿🇼', callingCode: '+263', currency: 'USD', region: 'Africa', methods: ['Card (Visa / Mastercard)', 'EcoCash (USD)'] },
  { name: 'Cameroon', flag: '🇨🇲', callingCode: '+237', currency: 'XAF', region: 'Africa', methods: ['Mobile Money', 'Card (Visa / Mastercard)'] },
  { name: 'Senegal', flag: '🇸🇳', callingCode: '+221', currency: 'XOF', region: 'Africa', methods: ['Mobile Money (Orange / Wave)', 'Card (Visa / Mastercard)'] },
  { name: "Côte d'Ivoire", flag: '🇨🇮', callingCode: '+225', currency: 'XOF', region: 'Africa', methods: ['Mobile Money (Orange / MTN)', 'Card (Visa / Mastercard)'] },
  { name: 'Egypt', flag: '🇪🇬', callingCode: '+20', currency: 'EGP', region: 'Africa', methods: ['Card (Visa / Mastercard)'] },
  { name: 'Morocco', flag: '🇲🇦', callingCode: '+212', currency: 'MAD', region: 'Africa', methods: ['Card (Visa / Mastercard)'] },
  { name: 'Botswana', flag: '🇧🇼', callingCode: '+267', currency: 'BWP', region: 'Africa', methods: ['Card (Visa / Mastercard)'] },
  // Europe
  { name: 'United Kingdom', flag: '🇬🇧', callingCode: '+44', currency: 'GBP', region: 'Europe', methods: ['Card (Visa / Mastercard)'] },
  { name: 'Germany', flag: '🇩🇪', callingCode: '+49', currency: 'EUR', region: 'Europe', methods: ['Card (Visa / Mastercard)'] },
  { name: 'Ireland', flag: '🇮🇪', callingCode: '+353', currency: 'EUR', region: 'Europe', methods: ['Card (Visa / Mastercard)'] },
  { name: 'Netherlands', flag: '🇳🇱', callingCode: '+31', currency: 'EUR', region: 'Europe', methods: ['Card (Visa / Mastercard)'] },
  { name: 'Luxembourg', flag: '🇱🇺', callingCode: '+352', currency: 'EUR', region: 'Europe', methods: ['Card (Visa / Mastercard)'] },
  { name: 'France', flag: '🇫🇷', callingCode: '+33', currency: 'EUR', region: 'Europe', methods: ['Card (Visa / Mastercard)'] },
  { name: 'Sweden', flag: '🇸🇪', callingCode: '+46', currency: 'SEK', region: 'Europe', methods: ['Card (Visa / Mastercard)'] },
  { name: 'Switzerland', flag: '🇨🇭', callingCode: '+41', currency: 'CHF', region: 'Europe', methods: ['Card (Visa / Mastercard)'] },
  { name: 'Norway', flag: '🇳🇴', callingCode: '+47', currency: 'NOK', region: 'Europe', methods: ['Card (Visa / Mastercard)'] },
  { name: 'Denmark', flag: '🇩🇰', callingCode: '+45', currency: 'DKK', region: 'Europe', methods: ['Card (Visa / Mastercard)'] },
  { name: 'Finland', flag: '🇫🇮', callingCode: '+358', currency: 'EUR', region: 'Europe', methods: ['Card (Visa / Mastercard)'] },
  { name: 'Belgium', flag: '🇧🇪', callingCode: '+32', currency: 'EUR', region: 'Europe', methods: ['Card (Visa / Mastercard)'] },
  { name: 'Poland', flag: '🇵🇱', callingCode: '+48', currency: 'PLN', region: 'Europe', methods: ['Card (Visa / Mastercard)'] },
  { name: 'Portugal', flag: '🇵🇹', callingCode: '+351', currency: 'EUR', region: 'Europe', methods: ['Card (Visa / Mastercard)'] },
  // North America
  { name: 'United States', flag: '🇺🇸', callingCode: '+1', currency: 'USD', region: 'North America', methods: ['Card (Visa / Mastercard)'] },
  { name: 'Canada', flag: '🇨🇦', callingCode: '+1', currency: 'CAD', region: 'North America', methods: ['Card (Visa / Mastercard)'] },
  // Middle East
  { name: 'United Arab Emirates', flag: '🇦🇪', callingCode: '+971', currency: 'AED', region: 'Middle East', methods: ['Card (Visa / Mastercard)'] },
  { name: 'Saudi Arabia', flag: '🇸🇦', callingCode: '+966', currency: 'SAR', region: 'Middle East', methods: ['Card (Visa / Mastercard)'] },
  { name: 'Qatar', flag: '🇶🇦', callingCode: '+974', currency: 'QAR', region: 'Middle East', methods: ['Card (Visa / Mastercard)'] },
  { name: 'Kuwait', flag: '🇰🇼', callingCode: '+965', currency: 'KWD', region: 'Middle East', methods: ['Card (Visa / Mastercard)'] },
  { name: 'Bahrain', flag: '🇧🇭', callingCode: '+973', currency: 'BHD', region: 'Middle East', methods: ['Card (Visa / Mastercard)'] },
  { name: 'Oman', flag: '🇴🇲', callingCode: '+968', currency: 'OMR', region: 'Middle East', methods: ['Card (Visa / Mastercard)'] },
  // Asia-Pacific
  { name: 'Australia', flag: '🇦🇺', callingCode: '+61', currency: 'AUD', region: 'Asia-Pacific', methods: ['Card (Visa / Mastercard)'] },
  { name: 'New Zealand', flag: '🇳🇿', callingCode: '+64', currency: 'NZD', region: 'Asia-Pacific', methods: ['Card (Visa / Mastercard)'] },
  { name: 'Singapore', flag: '🇸🇬', callingCode: '+65', currency: 'SGD', region: 'Asia-Pacific', methods: ['Card (Visa / Mastercard)'] },
  { name: 'Japan', flag: '🇯🇵', callingCode: '+81', currency: 'JPY', region: 'Asia-Pacific', methods: ['Card (Visa / Mastercard)'] },
  { name: 'South Korea', flag: '🇰🇷', callingCode: '+82', currency: 'KRW', region: 'Asia-Pacific', methods: ['Card (Visa / Mastercard)'] },
  { name: 'Malaysia', flag: '🇲🇾', callingCode: '+60', currency: 'MYR', region: 'Asia-Pacific', methods: ['Card (Visa / Mastercard)'] },
  { name: 'India', flag: '🇮🇳', callingCode: '+91', currency: 'INR', region: 'Asia-Pacific', methods: ['Card (Visa / Mastercard)'] },
];

export const DEFAULT_FALLBACK_RATES: Record<string, number> = {
  USD: 1.0,
  KES: 129.5,
  UGX: 3680.0,
  TZS: 2620.0,
  NGN: 1580.0,
  GHS: 15.2,
  ZAR: 18.2,
  ETB: 125.0,
  RWF: 1380.0,
  ZMW: 27.5,
  XAF: 605.0,
  XOF: 605.0,
  EGP: 49.5,
  MAD: 10.0,
  BWP: 13.7,
  GBP: 0.79,
  EUR: 0.92,
  NOK: 11.0,
  DKK: 6.86,
  PLN: 4.0,
  CAD: 1.39,
  AUD: 1.53,
  NZD: 1.68,
  AED: 3.6725,
  SAR: 3.75,
  QAR: 3.64,
  KWD: 0.307,
  BHD: 0.376,
  OMR: 0.385,
  CHF: 0.88,
  SEK: 10.6,
  SGD: 1.34,
  INR: 84.5,
  JPY: 153.0,
  KRW: 1380.0,
  MYR: 4.45,
};

const ZERO_DECIMAL_CURRENCIES = new Set(['UGX', 'TZS', 'RWF', 'JPY', 'XAF', 'XOF']);
const THREE_DECIMAL_CURRENCIES = new Set(['KWD', 'BHD', 'OMR']);

export function getCurrencyDecimals(currency: string): number {
  const code = currency.toUpperCase();
  if (ZERO_DECIMAL_CURRENCIES.has(code)) return 0;
  if (THREE_DECIMAL_CURRENCIES.has(code)) return 3;
  return 2;
}

export function convertUsdAmount(usdAmount: number, currency: string, rate?: number | null): number {
  const code = currency.toUpperCase();
  const safeRate = rate && Number.isFinite(rate) && rate > 0 ? rate : DEFAULT_FALLBACK_RATES[code] ?? 1.0;
  const decimals = getCurrencyDecimals(code);
  const factor = Math.pow(10, decimals);
  return Math.round(usdAmount * safeRate * factor) / factor;
}

export function formatAmountWithCode(amount: number, currency: string): string {
  const code = currency.toUpperCase();
  const decimals = getCurrencyDecimals(code);
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
  return `${code} ${formatted}`;
}

export function getPaymentCountryConfig(countryName: string): PaymentCountryConfig {
  const normalized = countryName.trim().toLowerCase();
  const alias = normalized === 'uae' ? 'united arab emirates' : normalized;
  return PAYMENT_COUNTRIES.find((c) => c.name.toLowerCase() === alias) ?? PAYMENT_COUNTRIES[0];
}
