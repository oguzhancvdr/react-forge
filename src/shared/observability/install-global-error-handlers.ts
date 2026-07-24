import { shouldReportError } from '@/shared/errors/should-report-error';
import { reportError } from '@/shared/observability/error-reporter';

export function installGlobalErrorHandlers(): () => void {
  function handleWindowError(event: ErrorEvent): void {
    const error = event.error ?? new Error(event.message || 'An unhandled browser error occurred.');

    if (!shouldReportError(error)) {
      return;
    }

    reportError(error, {
      source: 'window',
    });
  }

  function handleUnhandledRejection(event: PromiseRejectionEvent): void {
    if (!shouldReportError(event.reason)) {
      return;
    }

    reportError(event.reason, {
      source: 'unhandled-rejection',
    });
  }

  window.addEventListener('error', handleWindowError);

  window.addEventListener('unhandledrejection', handleUnhandledRejection);

  return () => {
    window.removeEventListener('error', handleWindowError);

    window.removeEventListener('unhandledrejection', handleUnhandledRejection);
  };
}
