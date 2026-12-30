import { isOriginAllowed, safeText, sendTelegramAlert } from './_lib.js';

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

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON request body.' });
    }
  }

  const name = safeText(body?.name, 100);
  const email = safeText(body?.email, 120);
  const phone = safeText(body?.phone, 32);
  const country = safeText(body?.country, 60);
  const receipt = safeText(body?.receipt, 32).toUpperCase();
  const role = safeText(body?.role, 80) || 'Agency Registration Fee';

  if (!receipt || receipt.length < 5) {
    return res.status(400).json({ error: 'Please enter a valid M-PESA receipt code.' });
  }

  const result = await sendTelegramAlert(
    [
      'M-PESA Till Payment Submitted (TimeStamp Careers)',
      `Name: ${name || 'N/A'}`,
      `Email: ${email || 'N/A'}`,
      `Country: ${country || 'Kenya'}`,
      `Phone: ${phone || 'N/A'}`,
      `Role: ${role}`,
      `Receipt Code: ${receipt}`,
      'Action: Verify in M-PESA statement and confirm paid status.',
    ].join('\n')
  ).catch(() => ({ sent: false, reason: 'network_error' }));

  return res.status(200).json({
    ok: true,
    receipt,
    notified: Boolean(result?.sent),
  });
}
