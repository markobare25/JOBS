import {
  getFeeKes,
  getMpesaBaseUrl,
  getMpesaTimestamp,
  isOriginAllowed,
  normalizeKenyanPhone,
  safeText,
  sendTelegramAlert,
} from './_lib.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  if (!isOriginAllowed(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }

  const consumerKey = (process.env.MPESA_CONSUMER_KEY || '').trim();
  const consumerSecret = (process.env.MPESA_CONSUMER_SECRET || '').trim();
  const shortcode = (process.env.MPESA_SHORTCODE || '').trim();
  const tillNumber = (process.env.MPESA_TILL_NUMBER || shortcode).trim();
  const passkey = (process.env.MPESA_PASSKEY || '').trim();
  const callbackBase = (process.env.MPESA_CALLBACK_URL || '').trim();

  if (!consumerKey || !consumerSecret || !shortcode || !passkey || !callbackBase) {
    return res.status(503).json({
      error:
        'M-PESA STK Push is not configured yet. Add MPESA_CONSUMER_KEY, MPESA_CONSUMER_SECRET, MPESA_SHORTCODE, MPESA_PASSKEY, and MPESA_CALLBACK_URL in Vercel Environment Variables.',
    });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON request body.' });
    }
  }

  const phone = normalizeKenyanPhone(body?.phone);
  if (!phone) {
    return res.status(400).json({ error: 'Enter a valid Kenyan M-PESA number (e.g. 0712 345 678).' });
  }

  const name = safeText(body?.name, 100) || 'Job Seeker';
  const email = safeText(body?.email, 120) || 'N/A';
  const role = safeText(body?.role, 80) || 'Agency Registration Fee';
  const amount = getFeeKes();

  const transactionType =
    (process.env.MPESA_TRANSACTION_TYPE || '').trim() || 'CustomerBuyGoodsOnline';
  const partyB = transactionType === 'CustomerBuyGoodsOnline' ? tillNumber : shortcode;

  let callbackUrl = callbackBase;
  const cbToken = (process.env.MPESA_CALLBACK_TOKEN || '').trim();
  if (cbToken) {
    const sep = callbackBase.includes('?') ? '&' : '?';
    callbackUrl = `${callbackBase}${sep}token=${encodeURIComponent(cbToken)}`;
  }

  try {
    const baseUrl = getMpesaBaseUrl();
    const authB64 = Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64');
    const tokenRes = await fetch(
      `${baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
      {
        headers: { Authorization: `Basic ${authB64}` },
      }
    );
    const tokenData = await tokenRes.json().catch(() => ({}));
    if (!tokenRes.ok || !tokenData.access_token) {
      return res.status(502).json({ error: 'Could not authenticate with M-PESA.' });
    }

    const timestamp = getMpesaTimestamp();
    const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString('base64');

    const stkRes = await fetch(`${baseUrl}/mpesa/stkpush/v1/processrequest`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        BusinessShortCode: shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: transactionType,
        Amount: amount,
        PartyA: phone,
        PartyB: partyB,
        PhoneNumber: phone,
        CallBackURL: callbackUrl,
        AccountReference: 'TimeStampCareers',
        TransactionDesc: 'USD 10 Agency Fee',
      }),
    });

    const stkData = await stkRes.json().catch(() => ({}));
    if (!stkRes.ok || stkData.ResponseCode !== '0') {
      return res.status(502).json({
        error: stkData.errorMessage || stkData.ResponseDescription || 'Failed to initiate M-PESA STK Push.',
      });
    }

    await sendTelegramAlert(
      [
        'M-PESA STK Push Initiated',
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone: +${phone}`,
        `Role: ${role}`,
        `Amount: KES ${amount}`,
        `CheckoutID: ${stkData.CheckoutRequestID || 'N/A'}`,
      ].join('\n')
    ).catch(() => null);

    return res.status(200).json({
      ok: true,
      checkoutRequestId: stkData.CheckoutRequestID || null,
      amountKes: amount,
      message: stkData.CustomerMessage || 'Check your phone and enter your M-PESA PIN to complete payment.',
    });
  } catch {
    return res.status(502).json({ error: 'Unable to reach M-PESA right now. Please try again.' });
  }
}
