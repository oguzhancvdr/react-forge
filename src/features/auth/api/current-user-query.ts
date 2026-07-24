import { queryOptions } from '@tanstack/react-query';

import { authQueryKeys } from './auth-query-keys';
import { getCurrentUser } from './get-current-user';

export const currentUserQueryOptions = queryOptions({
  queryKey: authQueryKeys.currentUser(),

  queryFn: ({ signal }) =>
    getCurrentUser({
      signal,
    }),

  staleTime: 60_000,
});
