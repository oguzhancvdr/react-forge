import { apiClient } from '@/shared/api/api-client';
import { isApiError } from '@/shared/api/api-error';

import { isMockAuthEnabled, logoutFromMockAuth } from './mock-auth';

export async function logout(): Promise<void> {
  if (isMockAuthEnabled()) {
    logoutFromMockAuth();
    return;
  }

  try {
    await apiClient.post<void>('/auth/logout');
  } catch (error) {
    // An expired session is already effectively logged out.
    if (isApiError(error) && error.status === 401) {
      return;
    }

    throw error;
  }
}
