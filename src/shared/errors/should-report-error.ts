import { isApiError } from '@/shared/api/api-error';

export function isAbortError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null || !('name' in error)) {
    return false;
  }

  return error.name === 'AbortError';
}

export function shouldReportError(error: unknown): boolean {
  if (isAbortError(error)) {
    return false;
  }

  if (!isApiError(error)) {
    return true;
  }

  if (error.code === 'INVALID_JSON' || error.code === 'INVALID_RESPONSE') {
    return true;
  }

  return error.status === 0 || error.status >= 500;
}
