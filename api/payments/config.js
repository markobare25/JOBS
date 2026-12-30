import { FEE_USD, getFeeKes } from './_lib.js';

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const mpesaStkEnabled = Boolean(
    process.env.MPESA_CONSUMER_KEY &&
      process.env.MPESA_CONSUMER_SECRET &&
      process.env.MPESA_SHORTCODE &&
      process.env.MPESA_PASSKEY &&
      process.env.MPESA_CALLBACK_URL
  );

  const tillNumber = (
    process.env.MPESA_TILL_NUMBER ||
    process.env.MPESA_SHORTCODE ||
    ''
  ).trim();

  return res.status(200).json({
    feeUsd: FEE_USD,
    feeKes: getFeeKes(),
    mpesaStkEnabled,
    tillNumber,
    telegramConfigured: Boolean(
      process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID
    ),
  });
}
