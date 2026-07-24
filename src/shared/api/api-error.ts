export type ApiErrorOptions = {
  cause?: unknown;
  code?: string;
  details?: unknown;
  method: string;
  status: number;
  url: string;
};

export class ApiError extends Error {
  readonly code?: string;
  readonly details?: unknown;
  readonly method: string;
  readonly status: number;
  readonly url: string;

  constructor(message: string, options: ApiErrorOptions) {
    super(message, {
      cause: options.cause,
    });

    this.name = 'ApiError';
    this.code = options.code;
    this.details = options.details;
    this.method = options.method;
    this.status = options.status;
    this.url = options.url;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}
