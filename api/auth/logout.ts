import type { VercelLikeRequest, VercelLikeResponse } from '../_lib/http.js';
import {
  clearSessionCookie,
  handleOptions,
  isSafeCsrfRequest,
  requireMethod,
  sendJson,
} from '../_lib/http.js';

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse): Promise<void> {
  if (handleOptions(req, res)) return;
  if (!requireMethod(req, res, 'POST')) return;
  if (!isSafeCsrfRequest(req)) {
    sendJson(res, 403, { error: 'Invalid request origin.' });
    return;
  }

  // Clear only the HttpOnly session cookie; never delete user records from Redis.
  clearSessionCookie(req, res);
  sendJson(res, 200, { ok: true });
}
