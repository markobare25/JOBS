export interface ExchangeRateResponse {
  base: string;
  usdAmount: number;
  provider: string;
  updatedAt: string;
  rates: Record<string, number>;
  selected: {
    country: string;
    currency: string;
    rate: number;
    localAmount: number;
  } | null;
}

export interface PaymentProviderConfig {
  flutterwaveConfigured: boolean;
  mpesaConfigured: boolean;
  webhookConfigured: boolean;
  mpesaEnvironment: 'sandbox' | 'production';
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

export async function fetchExchangeRates(country: string, usdAmount = 5): Promise<ExchangeRateResponse> {
  const params = new URLSearchParams({
    country,
    usd: String(usdAmount),
  });
  const res = await fetch(`/api/exchange-rates?${params.toString()}`);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Could not load live exchange rates.');
  }
  return data as ExchangeRateResponse;
}

export async function fetchPaymentConfig(): Promise<PaymentProviderConfig> {
  const res = await fetch('/api/payments/config');
  if (!res.ok) {
    return {
      flutterwaveConfigured: false,
      mpesaConfigured: false,
      webhookConfigured: false,
      mpesaEnvironment: 'sandbox',
    };
  }
  return (await res.json()) as PaymentProviderConfig;
}

export async function initiateServerPayment(payload: {
  userId: string;
  userEmail: string;
  userName: string;
  country: string;
  method: string;
  phone?: string;
  usdAmount: number;
  idempotencyKey?: string;
}): Promise<InitiatedPaymentPayload> {
  const res = await fetch('/api/payments/initiate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok && res.status !== 202) {
    throw new Error(data?.error || 'Could not start payment request.');
  }
  return data as InitiatedPaymentPayload;
}

export async function verifyServerPayment(reference: string, transactionId?: string): Promise<{
  verified: boolean;
  status: 'confirmed' | 'pending' | 'failed';
  message?: string;
  providerTxId?: string;
  receiptSignature?: string;
}> {
  const res = await fetch('/api/payments/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reference, transactionId }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Could not verify payment status.');
  }
  return data;
}

export async function notifyTelegramApplicant(payload: {
  eventType: 'registration' | 'profile_completed' | 'profile_updated';
  applicantId: string;
  fullName: string;
  country: string;
  phone: string;
  email: string;
  preferredJob?: string;
  education?: string;
  experience?: string;
  qualifications?: string;
  profileStatus: 'Completed' | 'Pending';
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

