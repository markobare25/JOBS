import type { VercelLikeRequest, VercelLikeResponse } from '../_lib/http.js';
import { handleOptions, requireMethod, sendJson } from '../_lib/http.js';
import { hasAnyAdmin } from '../_lib/authStore.js';

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse): Promise<void> {
  if (handleOptions(req, res)) return;
  if (!requireMethod(req, res, 'GET')) return;

  try {
    const configuredViaEnv = Boolean(
      process.env.ADMIN_EMAIL?.trim() && process.env.ADMIN_PASSWORD?.trim()
    );
    const hasAdmin = configuredViaEnv ? true : await hasAnyAdmin();
    sendJson(res, 200, { hasAdmin, configuredViaEnv });
  } catch (err) {
    console.error('[api/admin/bootstrap-status] Error:', err instanceof Error ? err.message : err);
    sendJson(res, 500, { error: 'Unable to check administrator setup status.' });
  }
}
