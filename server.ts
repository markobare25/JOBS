import 'dotenv/config';
import crypto from 'crypto';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Ephemeral signing secret fallback if PAYMENT_SIGNING_SECRET is not set
const RECEIPT_SIGNING_SECRET =
  process.env.PAYMENT_SIGNING_SECRET && process.env.PAYMENT_SIGNING_SECRET.trim().length > 0
    ? process.env.PAYMENT_SIGNING_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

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
  'United Kingdom': 'GBP',
  Canada: 'CAD',
  'United States': 'USD',
  Germany: 'EUR',
  Australia: 'AUD',
  'New Zealand': 'NZD',
  Ireland: 'EUR',
  Netherlands: 'EUR',
  France: 'EUR',
};

interface RatesCache {
  fetchedAt: number;
  timeLastUpdateUtc: string;
  provider: string;
  rates: Record<string, number>;
}

let ratesCache: RatesCache | null = null;
const RATES_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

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
    status: 'pending' | 'confirmed' | 'failed';
    createdAt: string;
  }
>();

// Prevent duplicate Telegram notifications for the same event + applicant
const sentTelegramNotifications = new Set<string>();

function sanitizeTelegramField(value: unknown, maxLen = 180): string {
  if (typeof value !== 'string') return 'Not provided';
  const cleaned = value.replace(/[\r\n]+/g, ' ').trim().slice(0, maxLen);
  return cleaned || 'Not provided';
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

function safeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isValidReference(ref: string): boolean {
  return /^[A-Za-z0-9_-]{6,80}$/.test(ref);
}

function signReceipt(payload: string): string {
  return crypto.createHmac('sha256', RECEIPT_SIGNING_SECRET).update(payload).digest('hex');
}

async function fetchLiveExchangeRates(): Promise<RatesCache> {
  const now = Date.now();
  if (ratesCache && now - ratesCache.fetchedAt < RATES_CACHE_TTL_MS) {
    return ratesCache;
  }

  const configuredUrl = process.env.EXCHANGE_RATE_API_URL?.trim();
  const endpoint =
    configuredUrl && configuredUrl.startsWith('https://')
      ? configuredUrl
      : 'https://open.er-api.com/v6/latest/USD';

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(endpoint, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new Error(`Exchange rate provider returned HTTP ${response.status}`);
    }
    const data = (await response.json()) as {
      result?: string;
      time_last_update_utc?: string;
      rates?: Record<string, number>;
    };
    if (!data.rates || typeof data.rates !== 'object' || typeof data.rates.USD !== 'number') {
      throw new Error('Malformed exchange rate payload');
    }

    ratesCache = {
      fetchedAt: now,
      timeLastUpdateUtc: data.time_last_update_utc || new Date().toUTCString(),
      provider: 'open.er-api.com',
      rates: data.rates,
    };
    return ratesCache;
  } finally {
    clearTimeout(timeout);
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Basic security headers (no X-Frame-Options because preview runs in an iframe)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'terralink-careers-api', timestamp: new Date().toISOString() });
  });

  app.get('/api/exchange-rates', async (req: Request, res: Response) => {
    try {
      const feeParam = Number(req.query.usd ?? 5);
      const usdAmount = Number.isFinite(feeParam) && feeParam >= 0 && feeParam <= 100 ? feeParam : 5;
      const cache = await fetchLiveExchangeRates();

      const supportedCurrencies = Array.from(new Set(Object.values(COUNTRY_CURRENCY_MAP)));
      const filteredRates: Record<string, number> = {};
      for (const code of supportedCurrencies) {
        if (typeof cache.rates[code] === 'number' && Number.isFinite(cache.rates[code])) {
          filteredRates[code] = cache.rates[code];
        }
      }

      const country = safeString(req.query.country, 80);
      const selectedCurrency = COUNTRY_CURRENCY_MAP[country] || 'USD';
      const rate = filteredRates[selectedCurrency] ?? 1;
      const localAmount = Number((usdAmount * rate).toFixed(selectedCurrency === 'UGX' || selectedCurrency === 'TZS' || selectedCurrency === 'RWF' ? 0 : 2));

      res.json({
        base: 'USD',
        usdAmount,
        provider: cache.provider,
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
    } catch (error) {
      res.status(502).json({
        error: 'Unable to reach live exchange rate service. Please try again in a moment.',
        details: error instanceof Error ? error.message : 'Unknown error',
      });
    }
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
      mpesaEnvironment: process.env.MPESA_ENV === 'production' ? 'production' : 'sandbox',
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
      const feeUsdInput = Number(req.body?.usdAmount ?? 5);
      const usdAmount = Number.isFinite(feeUsdInput) && feeUsdInput > 0 && feeUsdInput <= 100 ? feeUsdInput : 5;

      if (!userId || !userEmail || !country || !method) {
        res.status(400).json({ error: 'Missing required payment details (userId, userEmail, country, method).' });
        return;
      }

      if (idempotencyKey && initiatedPayments.has(idempotencyKey)) {
        res.json({
          duplicatePrevented: true,
          transaction: initiatedPayments.get(idempotencyKey),
        });
        return;
      }

      const rates = await fetchLiveExchangeRates();
      const currency = COUNTRY_CURRENCY_MAP[country] || 'USD';
      const exchangeRate = rates.rates[currency] ?? 1;
      const decimals = currency === 'UGX' || currency === 'TZS' || currency === 'RWF' ? 0 : 2;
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
              description: `$${usdAmount} USD agency registration fee (non-guarantee of employment or visa).`,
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
            CallBackURL: process.env.MPESA_CALLBACK_URL?.trim() || `${process.env.APP_URL || ''}/api/payments/webhook`,
            AccountReference: reference,
            TransactionDesc: 'Terralink Registration Fee',
          }),
        });
        const stkData = (await stkRes.json()) as { ResponseCode?: string; CustomerMessage?: string; CheckoutRequestID?: string; errorMessage?: string };
        if (stkRes.ok && stkData.ResponseCode === '0') {
          initiatedPayments.set(idempotencyKey || reference, record);
          res.json({
            status: 'stk_push_sent',
            message: stkData.CustomerMessage || 'Check your phone to enter your M-Pesa PIN.',
            checkoutRequestId: stkData.CheckoutRequestID,
            transaction: record,
          });
          return;
        }
        res.status(502).json({
          error: stkData.errorMessage || 'M-Pesa STK Push request could not be completed.',
          transaction: record,
        });
        return;
      }

      // Honest pending state when live payment gateway keys have not yet been configured in Secrets
      initiatedPayments.set(idempotencyKey || reference, record);
      res.status(202).json({
        status: 'provider_not_configured',
        message:
          provider === 'mpesa'
            ? 'Your pending transaction reference has been recorded. Live M-Pesa STK Push requires MPESA_CONSUMER_KEY, MPESA_CONSUMER_SECRET, MPESA_SHORTCODE, and MPESA_PASSKEY in server secrets.'
            : 'Your pending transaction reference has been recorded. Live card/mobile money checkout requires FLUTTERWAVE_SECRET_KEY in server secrets.',
        transaction: record,
      });
    } catch (error) {
      res.status(500).json({
        error: 'Failed to initiate registration fee payment.',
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

    const secretKey = process.env.FLUTTERWAVE_SECRET_KEY?.trim();
    if (!secretKey) {
      res.json({
        verified: false,
        status: 'pending',
        message:
          'Live payment verification is awaiting server payment credentials (FLUTTERWAVE_SECRET_KEY). Accounts are never activated from unverified browser responses.',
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
    }

    res.status(200).json({ received: true });
  });

  // Telegram Bot API status (never exposes token or chat ID)
  app.get('/api/telegram/status', (_req: Request, res: Response) => {
    const configured = Boolean(process.env.TELEGRAM_BOT_TOKEN?.trim() && process.env.TELEGRAM_CHAT_ID?.trim());
    res.json({ configured });
  });

  // Telegram notification for new job seeker registration or profile/CV update
  app.post('/api/telegram/notify', async (req: Request, res: Response) => {
    const eventType = safeString(req.body?.eventType, 40);
    const applicantId = safeString(req.body?.applicantId, 128);
    const privacyConsent = Boolean(req.body?.privacyConsent);

    if (!applicantId || !['registration', 'profile_completed', 'profile_updated'].includes(eventType)) {
      res.status(400).json({ sent: false, error: 'Invalid Telegram notification payload.' });
      return;
    }

    if (!privacyConsent) {
      res.status(400).json({ sent: false, error: 'Applicant privacy consent is required before sending recruitment notifications.' });
      return;
    }

    const dedupeKey =
      safeString(req.body?.dedupeKey, 160) ||
      `${eventType}:${applicantId}`;

    if (sentTelegramNotifications.has(dedupeKey)) {
      res.json({ sent: true, duplicatePrevented: true });
      return;
    }

    const fullName = sanitizeTelegramField(req.body?.fullName, 120);
    const country = sanitizeTelegramField(req.body?.country, 80);
    const phone = sanitizeTelegramField(req.body?.phone, 40);
    const email = sanitizeTelegramField(req.body?.email, 160);
    const preferredJob = sanitizeTelegramField(req.body?.preferredJob, 120);
    const education = sanitizeTelegramField(req.body?.education, 100);
    const experience = sanitizeTelegramField(req.body?.experience, 60);
    const qualifications = sanitizeTelegramField(req.body?.qualifications, 400);
    const profileStatus = sanitizeTelegramField(req.body?.profileStatus, 30);
    const cvUpdated = Boolean(req.body?.cvUpdated);
    const appUrl = process.env.APP_URL?.trim() || `${req.protocol}://${req.get('host')}`;
    const reviewLink = `${appUrl}/?applicant=${encodeURIComponent(applicantId)}`;

    const heading =
      eventType === 'registration'
        ? 'NEW JOB SEEKER REGISTRATION'
        : eventType === 'profile_completed'
        ? 'JOB SEEKER PROFILE COMPLETED'
        : cvUpdated
        ? 'JOB SEEKER CV / QUALIFICATIONS UPDATED'
        : 'JOB SEEKER PROFILE UPDATED';

    // Strictly excludes passwords, auth tokens, and confidential identity document files
    const messageText = [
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
      `Registration Date: ${new Date().toISOString().split('T')[0]}`,
      `Profile Status: ${profileStatus}`,
      `Review Link: ${reviewLink}`,
    ].join('\n');

    const result = await sendTelegramMessage(messageText);
    if (result.sent) {
      sentTelegramNotifications.add(dedupeKey);
    }

    res.status(result.sent ? 200 : 202).json({
      sent: result.sent,
      reason: result.reason,
    });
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
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
