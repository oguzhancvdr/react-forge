import { useEffect } from 'react';
import { isRouteErrorResponse, Link, useRouteError } from 'react-router';

import { paths } from '@/app/routing/paths';
import { shouldReportError } from '@/shared/errors/should-report-error';
import { reportError } from '@/shared/observability/error-reporter';
import { ErrorState } from '@/shared/ui/error-state';

type ErrorDetails = {
  message: string;
  title: string;
};

function getRouteErrorDetails(error: unknown): ErrorDetails {
  if (isRouteErrorResponse(error)) {
    switch (error.status) {
      case 401:
        return {
          title: 'Authentication required',
          message: 'You must sign in to access this page.',
        };

      case 403:
        return {
          title: 'Access denied',
          message: 'You do not have permission to access this page.',
        };

      case 404:
        return {
          title: 'Page not found',
          message: 'The requested page or resource could not be found.',
        };

      default:
        return {
          title: 'Request failed',
          message: 'The requested operation could not be completed.',
        };
    }
  }

  if (import.meta.env.DEV && error instanceof Error) {
    return {
      title: 'Something went wrong',
      message: error.message,
    };
  }

  return {
    title: 'Something went wrong',
    message: 'An unexpected application error occurred.',
  };
}

function reportRouteError(error: unknown): void {
  if (isRouteErrorResponse(error)) {
    if (error.status < 500) {
      return;
    }

    reportError(new Error(`Route request failed with status ${error.status}.`), {
      attributes: {
        status: error.status,
      },
      source: 'route',
    });

    return;
  }

  if (shouldReportError(error)) {
    reportError(error, {
      source: 'route',
    });
  }
}

export function RootErrorBoundary() {
  const error = useRouteError();
  const details = getRouteErrorDetails(error);

  useEffect(() => {
    reportRouteError(error);
  }, [error]);

  return (
    <main className="page-shell" id="main-content">
      <ErrorState
        message={details.message}
        onRetry={() => {
          window.location.reload();
        }}
        secondaryAction={<Link to={paths.home}>Return home</Link>}
        title={details.title}
      />
    </main>
  );
}
