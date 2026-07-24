import { isApiError } from '@/shared/api/api-error';

export type ErrorSource =
  'component' | 'mutation' | 'query' | 'route' | 'unhandled-rejection' | 'window';

export type ErrorAttributeValue = boolean | number | string;

export type ErrorReportContext = {
  attributes?: Record<string, ErrorAttributeValue>;
  boundary?: string;
  componentStack?: string;
  operation?: string;
  source: ErrorSource;
};

export type ErrorReporter = {
  captureException(error: Error, context: ErrorReportContext): void;
};

const developmentReporter: ErrorReporter = {
  captureException(error, context) {
    if (!import.meta.env.DEV) {
      return;
    }

    // oxlint-disable-next-line no-console
    console.error('[application-error]', context, error);
  },
};

let activeReporter: ErrorReporter = developmentReporter;

export function normalizeError(value: unknown): Error {
  if (value instanceof Error) {
    return value;
  }

  if (typeof value === 'string') {
    return new Error(value);
  }

  return new Error('An unknown value was thrown.', {
    cause: value,
  });
}

function createReportableError(error: Error): Error {
  if (!isApiError(error)) {
    return error;
  }

  const reportableError = new Error('An API request failed.');

  reportableError.name = 'ApiError';
  reportableError.stack = error.stack;

  return reportableError;
}

export function setErrorReporter(reporter: ErrorReporter): () => void {
  const previousReporter = activeReporter;

  activeReporter = reporter;

  return () => {
    activeReporter = previousReporter;
  };
}

export function reportError(value: unknown, context: ErrorReportContext): void {
  const normalizedError = normalizeError(value);

  const attributes = isApiError(normalizedError)
    ? {
        ...context.attributes,
        apiCode: normalizedError.code ?? 'UNKNOWN',
        apiStatus: normalizedError.status,
      }
    : context.attributes;

  try {
    activeReporter.captureException(createReportableError(normalizedError), {
      ...context,
      attributes,
    });
  } catch (reportingError) {
    if (!import.meta.env.DEV) {
      return;
    }

    // oxlint-disable-next-line no-console
    console.error('[error-reporter-failure]', reportingError);
  }
}
