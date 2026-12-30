import { safeText, sendTelegramAlert, timingSafeMatch } from './_lib.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  // Optional webhook shared token validation when MPESA_CALLBACK_TOKEN is configured
  const expectedToken = (process.env.MPESA_CALLBACK_TOKEN || '').trim();
  if (expectedToken) {
    const providedToken = String(req.query?.token || req.headers['x-callback-token'] || '');
    if (!providedToken || !timingSafeMatch(providedToken, expectedToken)) {
      return res.status(403).json({ error: 'Invalid callback token.' });
    }
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ResultCode: 1, ResultDesc: 'Invalid JSON' });
    }
  }

  const stk = body?.Body?.stkCallback;
  if (!stk || typeof stk.ResultCode !== 'number') {
    return res.status(400).json({ ResultCode: 1, ResultDesc: 'Invalid callback payload' });
  }

  if (stk.ResultCode === 0) {
    const items = Array.isArray(stk.CallbackMetadata?.Item) ? stk.CallbackMetadata.Item : [];
    const lookup = (name) => items.find((i) => i && i.Name === name)?.Value;
    const receipt = safeText(lookup('MpesaReceiptNumber'), 40) || 'N/A';
    const amount = safeText(lookup('Amount'), 20) || 'N/A';
    const phone = safeText(lookup('PhoneNumber'), 20) || 'N/A';
    const date = safeText(lookup('TransactionDate'), 24) || 'N/A';

    await sendTelegramAlert(
      [
        'M-PESA Payment CONFIRMED (TimeStamp Careers)',
        `Receipt: ${receipt}`,
        `Amount: KES ${amount}`,
        `Phone: +${phone}`,
        `Date: ${date}`,
        `CheckoutID: ${safeText(stk.CheckoutRequestID, 80)}`,
        'Status: PAID',
      ].join('\n')
    ).catch(() => null);
  }

  return res.status(200).json({ ResultCode: 0, ResultDesc: 'Accepted' });
}
