import { FEE_USD } from './_lib.js';

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  return res.status(200).json({
    feeUsd: FEE_USD,
    paymentMethod: 'whatsapp_manual',
    manualApprovalRequired: true,
  });
}
