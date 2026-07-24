import { redirect, type MiddlewareFunction } from 'react-router';

import { authenticatedUserContext } from '@/app/routing/auth-middleware';
import { canAccess, type AccessRequirement } from '@/shared/authorization/access';

export function requireAccess(requirement: AccessRequirement): MiddlewareFunction {
  return async ({ context, request }, next) => {
    const user = context.get(authenticatedUserContext);

    if (!user) {
      const url = new URL(request.url);

      throw redirect(`/login?redirectTo=${encodeURIComponent(`${url.pathname}${url.search}`)}`);
    }

    const allowed = canAccess(
      {
        permissions: user.permissions,
        roles: user.roles,
      },
      requirement,
    );

    if (!allowed) {
      throw new Response('Access denied', {
        status: 403,
        statusText: 'Forbidden',
      });
    }

    return next();
  };
}
