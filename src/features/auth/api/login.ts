import { apiClient } from '@/shared/api/api-client';

import {
  authenticatedUserSchema,
  type AuthenticatedUser,
} from '../schemas/authenticated-user-schema';

import type { LoginCredentials } from '../schemas/login-schema';
import { isMockAuthEnabled, loginWithMockAuth } from './mock-auth';

export function login(credentials: LoginCredentials): Promise<AuthenticatedUser> {
  if (isMockAuthEnabled()) {
    return Promise.resolve(loginWithMockAuth(credentials));
  }

  return apiClient.post<AuthenticatedUser>('/auth/login', {
    json: credentials,
    schema: authenticatedUserSchema,
  });
}
