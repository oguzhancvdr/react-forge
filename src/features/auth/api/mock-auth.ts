import type { AuthenticatedUser } from '../schemas/authenticated-user-schema';
import type { LoginCredentials } from '../schemas/login-schema';

import { ApiError } from '@/shared/api/api-error';
import { getEnvironment } from '@/shared/config/env';

const mockSessionStorageKey = 'react-forge.mock-auth.user';

const mockUser: AuthenticatedUser = {
  displayName: 'Developer User',
  id: 'developer',
  permissions: [],
  roles: ['DEVELOPER'],
};

export function isMockAuthEnabled(): boolean {
  return import.meta.env.MODE !== 'test' && getEnvironment().authMode === 'mock';
}

export function loginWithMockAuth(credentials: LoginCredentials): AuthenticatedUser {
  const { devAuthPassword, devAuthUsername } = getEnvironment();

  if (credentials.username !== devAuthUsername || credentials.password !== devAuthPassword) {
    throw new ApiError('The username or password is incorrect.', {
      code: 'INVALID_CREDENTIALS',
      method: 'POST',
      status: 401,
      url: '/api/auth/login',
    });
  }

  window.localStorage.setItem(mockSessionStorageKey, JSON.stringify(mockUser));

  return mockUser;
}

export function getMockCurrentUser(): AuthenticatedUser | null {
  const storedUser = window.localStorage.getItem(mockSessionStorageKey);

  if (!storedUser) {
    return null;
  }

  try {
    return JSON.parse(storedUser) as AuthenticatedUser;
  } catch {
    window.localStorage.removeItem(mockSessionStorageKey);
    return null;
  }
}

export function logoutFromMockAuth(): void {
  window.localStorage.removeItem(mockSessionStorageKey);
}
