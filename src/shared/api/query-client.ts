import { MutationCache, QueryCache, QueryClient, type QueryKey } from '@tanstack/react-query';

import { isApiError } from '@/shared/api/api-error';
import { isAbortError, shouldReportError } from '@/shared/errors/should-report-error';
import { reportError } from '@/shared/observability/error-reporter';

function getOperationName(queryKey: QueryKey | undefined): string | undefined {
  const rootKey = queryKey?.[0];

  return typeof rootKey === 'string' ? rootKey : undefined;
}

function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= 1 || isAbortError(error)) {
    return false;
  }

  if (!isApiError(error)) {
    return true;
  }

  return error.status === 0 || error.status === 408 || error.status === 429 || error.status >= 500;
}

const queryCache = new QueryCache({
  onError(error, query) {
    if (!shouldReportError(error)) {
      return;
    }

    reportError(error, {
      operation: getOperationName(query.queryKey),
      source: 'query',
    });
  },
});

const mutationCache = new MutationCache({
  onError(error, _variables, _context, mutation) {
    if (!shouldReportError(error)) {
      return;
    }

    reportError(error, {
      operation: getOperationName(mutation.options.mutationKey),
      source: 'mutation',
    });
  },
});

export const queryClient = new QueryClient({
  mutationCache,
  queryCache,

  defaultOptions: {
    queries: {
      retry: shouldRetryQuery,
      staleTime: 30_000,
    },

    mutations: {
      retry: false,
    },
  },
});
