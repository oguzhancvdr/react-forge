import { createContext, redirect, type MiddlewareFunction } from 'react-router';

import { currentUserQueryOptions } from '@/features/auth/api/current-user-query';
import type { AuthenticatedUser } from '@/features/auth/schemas/authenticated-user-schema';
import { queryClient } from '@/shared/api/query-client';

import { paths } from './paths';
import { getSafeRedirectTo } from './safe-redirect';

export const authenticatedUserContext = createContext<AuthenticatedUser>();

export const requireAuthenticatedUser: MiddlewareFunction = async function requireAuthenticatedUser(
  { context, request },
  next,
) {
  const user = await queryClient.fetchQuery(currentUserQueryOptions);

  if (!user) {
    const requestedUrl = new URL(request.url);
    const redirectTo = `${requestedUrl.pathname}` + `${requestedUrl.search}`;

    throw redirect(`${paths.login}?redirectTo=${encodeURIComponent(redirectTo)}`);
  }

  context.set(authenticatedUserContext, user);

  return next();
};

export const redirectAuthenticatedUser: MiddlewareFunction =
  async function redirectAuthenticatedUser({ request }, next) {
    const user = await queryClient.fetchQuery(currentUserQueryOptions);

    if (!user) {
      return next();
    }

    const requestUrl = new URL(request.url);

    throw redirect(getSafeRedirectTo(requestUrl.searchParams.get('redirectTo')));
  };
