import crypto from 'node:crypto';

const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;

function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest();
}

function safeEqual(a, b) {
  const hashA = sha256(a);
  const hashB = sha256(b);
  return crypto.timingSafeEqual(hashA, hashB);
}

function signToken(email, secret) {
  const payload = Buffer.from(
    JSON.stringify({ email, role: 'admin', exp: Date.now() + TOKEN_TTL_MS })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function isOriginAllowed(req) {
  const origin = req.headers.origin;
  if (!origin) return req.headers['x-requested-with'] === 'fetch';
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const expectedHost = String(
      req.headers['x-forwarded-host'] || req.headers.host || ''
    )
      .split(',')[0]
      .trim()
      .toLowerCase();
    return Boolean(expectedHost) && originHost === expectedHost;
  } catch {
    return false;
  }
}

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

  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '';
  const sessionSecret = (process.env.SESSION_SECRET || '').trim();

  if (!adminEmail || !adminPassword || !sessionSecret) {
    return res.status(503).json({
      error:
        'Admin sign-in is not configured yet. Add ADMIN_EMAIL, ADMIN_PASSWORD, and SESSION_SECRET in Vercel Project Settings.',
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

  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!email || !password) {
    return res.status(400).json({ error: 'Please enter both email and password.' });
  }

  const emailOk = safeEqual(email, adminEmail);
  const passwordOk = safeEqual(password, adminPassword);

  if (!emailOk || !passwordOk) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = signToken(adminEmail, sessionSecret);
  return res.status(200).json({ token, email: adminEmail });
}
