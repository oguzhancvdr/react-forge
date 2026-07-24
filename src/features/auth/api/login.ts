import { apiClient } from '@/shared/api/api-client';

import {
  authenticatedUserSchema,
  type AuthenticatedUser,
} from '../schemas/authenticated-user-schema';

import type { LoginCredentials } from '../schemas/login-schema';

export function login(credentials: LoginCredentials): Promise<AuthenticatedUser> {
  return apiClient.post<AuthenticatedUser>('/auth/login', {
    json: credentials,
    schema: authenticatedUserSchema,
  });
}
