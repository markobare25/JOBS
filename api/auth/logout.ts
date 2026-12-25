import type { VercelLikeRequest, VercelLikeResponse } from '../_lib/http.js';
import {
  clearSessionCookie,
  getSessionTokenFromRequest,
  handleOptions,
  isSafeCsrfRequest,
  requireMethod,
  sendJson,
} from '../_lib/http.js';
import { deleteSessionByToken } from '../_lib/authStore.js';

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse): Promise<void> {
  if (handleOptions(req, res)) return;
  if (!requireMethod(req, res, 'POST')) return;
  if (!isSafeCsrfRequest(req)) {
    sendJson(res, 403, { error: 'Invalid request origin.' });
    return;
  }

  try {
    const rawToken = getSessionTokenFromRequest(req);
    await deleteSessionByToken(rawToken);
    clearSessionCookie(req, res);
    sendJson(res, 200, { ok: true });
  } catch (err) {
    console.error('[api/auth/logout] Error:', err instanceof Error ? err.message : err);
    clearSessionCookie(req, res);
    sendJson(res, 200, { ok: true });
  }
}
