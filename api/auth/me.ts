import type { VercelLikeRequest, VercelLikeResponse } from '../_lib/http.js';
import {
  getSessionTokenFromRequest,
  handleOptions,
  requireMethod,
  sendJson,
} from '../_lib/http.js';
import { buildUserPayload, getAuthenticatedUserFromToken } from '../_lib/authStore.js';

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse): Promise<void> {
  if (handleOptions(req, res)) return;
  if (!requireMethod(req, res, 'GET')) return;

  try {
    const rawToken = getSessionTokenFromRequest(req);
    const auth = await getAuthenticatedUserFromToken(rawToken);
    if (!auth) {
      sendJson(res, 200, {
        user: null,
        seekerProfile: null,
        employerProfile: null,
        isAdmin: false,
        adminRole: null,
      });
      return;
    }
    const payload = await buildUserPayload(auth.user);
    sendJson(res, 200, payload);
  } catch (err) {
    console.error('[api/auth/me] Error:', err instanceof Error ? err.message : err);
    sendJson(res, 200, {
      user: null,
      seekerProfile: null,
      employerProfile: null,
      isAdmin: false,
      adminRole: null,
    });
  }
}
