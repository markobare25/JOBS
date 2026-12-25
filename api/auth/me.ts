import type { VercelLikeRequest, VercelLikeResponse } from '../_lib/http.js';
import {
  buildEnvAdminSessionPayload,
  getPrimaryAdminCredentials,
  getSessionFromRequest,
  handleOptions,
  requireMethod,
  sendJson,
} from '../_lib/http.js';
import { buildUserPayload, findUserByEmail } from '../_lib/authStore.js';

const EMPTY_SESSION = {
  user: null,
  seekerProfile: null,
  employerProfile: null,
  isAdmin: false,
  adminRole: null,
};

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse): Promise<void> {
  if (handleOptions(req, res)) return;
  if (!requireMethod(req, res, 'GET')) return;

  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      sendJson(res, 200, EMPTY_SESSION);
      return;
    }

    if (session.role === 'admin' && session.uid === 'env-admin') {
      const envAdmin = getPrimaryAdminCredentials();
      if (!envAdmin || envAdmin.email !== session.email) {
        sendJson(res, 200, EMPTY_SESSION);
        return;
      }
      sendJson(res, 200, buildEnvAdminSessionPayload(envAdmin.email));
      return;
    }

    const user = await findUserByEmail(session.email);
    if (!user) {
      sendJson(res, 200, EMPTY_SESSION);
      return;
    }

    const payload = await buildUserPayload(user);
    sendJson(res, 200, payload);
  } catch (err) {
    console.error('[api/auth/me] Error:', err instanceof Error ? err.message : err);
    sendJson(res, 200, EMPTY_SESSION);
  }
}
