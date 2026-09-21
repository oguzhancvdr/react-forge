import { apiClient } from '@/shared/api/api-client';
import { isApiError } from '@/shared/api/api-error';

import {
  authenticatedUserSchema,
  type AuthenticatedUser,
} from '../schemas/authenticated-user-schema';
import { getMockCurrentUser, isMockAuthEnabled } from './mock-auth';

type GetCurrentUserOptions = {
  signal?: AbortSignal;
};

export async function getCurrentUser({
  signal,
}: GetCurrentUserOptions = {}): Promise<AuthenticatedUser | null> {
  if (isMockAuthEnabled()) {
    return getMockCurrentUser();
  }

  try {
    return await apiClient.get<AuthenticatedUser>('/auth/me', {
      schema: authenticatedUserSchema,
      signal,
    });
  } catch (error) {
    if (isApiError(error) && error.status === 401) {
      return null;
    }

    throw error;
  }
}
