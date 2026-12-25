import type { VercelLikeRequest, VercelLikeResponse } from '../_lib/http.js';
import {
  getSessionFromRequest,
  handleOptions,
  requireMethod,
  sendJson,
} from '../_lib/http.js';
import {
  assertPersistentStoreConfigured,
  findUserByEmail,
  isUserAdmin,
  listAllUsersSanitized,
  PersistentStoreUnavailableError,
} from '../_lib/authStore.js';

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse): Promise<void> {
  if (handleOptions(req, res)) return;
  if (!requireMethod(req, res, 'GET')) return;

  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      sendJson(res, 401, { error: 'Administrator sign-in required.' });
      return;
    }

    let allowed = session.role === 'admin';
    if (!allowed) {
      assertPersistentStoreConfigured();
      const user = await findUserByEmail(session.email);
      allowed = Boolean(user && (await isUserAdmin(user)));
    }
    if (!allowed) {
      sendJson(res, 403, { error: 'Administrator permissions required.' });
      return;
    }

    assertPersistentStoreConfigured();
    const users = await listAllUsersSanitized();
    sendJson(res, 200, { users });
  } catch (err) {
    if (err instanceof PersistentStoreUnavailableError) {
      sendJson(res, err.statusCode, { error: err.message });
      return;
    }
    console.error('[api/auth/users] Error:', err instanceof Error ? err.message : err);
    sendJson(res, 500, { error: 'Unable to load registered users.' });
  }
}
