export type DateLike = string | { toDate?: () => Date; toMillis?: () => number } | null | undefined;

export interface ApiError extends Error {
  status?: number;
}

export async function apiRequest<T = unknown>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has('X-Requested-With')) {
    headers.set('X-Requested-With', 'XMLHttpRequest');
  }
  if (options.body && typeof options.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let res: Response;
  try {
    res = await fetch(url, {
      ...options,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new Error('Unable to reach the server. Please check your internet connection and try again.');
  }

  const contentType = res.headers.get('content-type') || '';
  const text = await res.text();
  let payload: Record<string, unknown> | null = null;
  if (text.trim().length > 0 && !contentType.includes('text/html') && !text.trim().startsWith('<')) {
    try {
      payload = JSON.parse(text) as Record<string, unknown>;
    } catch {
      payload = null;
    }
  }

  if (!res.ok) {
    const serverMessage =
      payload && typeof payload.error === 'string' && payload.error.trim().length > 0
        ? payload.error
        : res.status === 401
        ? 'Please sign in to continue.'
        : res.status === 403
        ? 'You do not have permission to perform this action.'
        : res.status === 404
        ? 'The requested record could not be found.'
        : 'Request failed. Please try again.';
    const err = new Error(serverMessage) as ApiError;
    err.status = res.status;
    throw err;
  }

  return (payload as T) ?? ({} as T);
}

export function formatErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.'
): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  if (typeof error === 'string' && error.trim().length > 0) {
    return error;
  }
  return fallback;
}

export function toMillis(value: DateLike): number {
  if (!value) return 0;
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  if (typeof value.toMillis === 'function') {
    return value.toMillis();
  }
  if (typeof value.toDate === 'function') {
    const d = value.toDate();
    return d && !Number.isNaN(d.getTime()) ? d.getTime() : 0;
  }
  return 0;
}

export function formatDateValue(value: DateLike): string {
  const ms = toMillis(value);
  if (!ms) return '—';
  try {
    return new Date(ms).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '—';
  }
}

export function formatDateTimeValue(value: DateLike): string {
  const ms = toMillis(value);
  if (!ms) return '—';
  try {
    return new Date(ms).toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}
