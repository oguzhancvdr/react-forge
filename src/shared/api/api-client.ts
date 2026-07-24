import type { ZodType } from 'zod';

import { ApiError } from '@/shared/api/api-error';
import { getEnvironment } from '@/shared/config/env';

export type ApiRequestOptions<TData> = Omit<RequestInit, 'body' | 'method'> & {
  body?: BodyInit | null;
  json?: unknown;
  method?: string;
  schema?: ZodType<TData>;
};

type ApiMethodOptions<TData> = Omit<ApiRequestOptions<TData>, 'method'>;

function createApiUrl(path: string): string {
  if (/^[a-z][a-z\d+\-.]*:\/\//i.test(path) || path.startsWith('//')) {
    throw new TypeError('API request paths must be relative to VITE_API_URL.');
  }

  const { apiBaseUrl } = getEnvironment();
  const normalizedBaseUrl = apiBaseUrl === '/' ? '' : apiBaseUrl;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  return `${normalizedBaseUrl}${normalizedPath}`;
}

function createHeaders(headersInit: HeadersInit | undefined, hasJsonBody: boolean): Headers {
  const headers = new Headers(headersInit);

  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }

  if (hasJsonBody && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  return headers;
}

function isJsonResponse(response: Response): boolean {
  const contentType = response.headers.get('content-type') ?? '';

  return contentType.includes('application/json') || contentType.includes('+json');
}

async function readResponseBody(
  response: Response,
  request: {
    method: string;
    url: string;
  },
): Promise<unknown> {
  if (request.method === 'HEAD' || response.status === 204 || response.status === 205) {
    return undefined;
  }

  const text = await response.text();

  if (!text) {
    return undefined;
  }

  if (!isJsonResponse(response)) {
    return text;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch (cause) {
    throw new ApiError('The API returned malformed JSON.', {
      cause,
      code: 'INVALID_JSON',
      details: text,
      method: request.method,
      status: response.status,
      url: request.url,
    });
  }
}

function getStringProperty(value: unknown, propertyName: string): string | undefined {
  if (typeof value !== 'object' || value === null) {
    return undefined;
  }

  const property = (value as Record<string, unknown>)[propertyName];

  return typeof property === 'string' ? property : undefined;
}

function getHttpErrorMessage(data: unknown, response: Response): string {
  const message = getStringProperty(data, 'message');

  if (message) {
    return message;
  }

  if (typeof data === 'string' && data.trim()) {
    return data;
  }

  return response.statusText || `Request failed with status ${response.status}.`;
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

export async function apiRequest<TData = unknown>(
  path: string,
  options: ApiRequestOptions<TData> = {},
): Promise<TData> {
  const { body, credentials, headers, json, schema, ...requestInit } = options;

  if (json !== undefined && body !== undefined) {
    throw new TypeError('Use either "json" or "body", not both.');
  }

  const method = (options.method ?? 'GET').toUpperCase();

  const url = createApiUrl(path);

  let response: Response;

  try {
    response = await fetch(url, {
      ...requestInit,
      body: json !== undefined ? JSON.stringify(json) : body,
      credentials: credentials ?? 'include',
      headers: createHeaders(headers, json !== undefined),
      method,
    });
  } catch (cause) {
    if (isAbortError(cause)) {
      throw cause;
    }

    throw new ApiError('The API could not be reached.', {
      cause,
      code: 'NETWORK_ERROR',
      method,
      status: 0,
      url,
    });
  }

  const data = await readResponseBody(response, {
    method,
    url,
  });

  if (!response.ok) {
    throw new ApiError(getHttpErrorMessage(data, response), {
      code: getStringProperty(data, 'code') ?? 'HTTP_ERROR',
      details: data,
      method,
      status: response.status,
      url,
    });
  }

  if (!schema) {
    return data as TData;
  }

  const validationResult = schema.safeParse(data);

  if (!validationResult.success) {
    throw new ApiError('The API returned an invalid response.', {
      code: 'INVALID_RESPONSE',
      details: validationResult.error,
      method,
      status: response.status,
      url,
    });
  }

  return validationResult.data;
}

export const apiClient = {
  request: apiRequest,

  get<TData = unknown>(path: string, options: ApiMethodOptions<TData> = {}): Promise<TData> {
    return apiRequest(path, {
      ...options,
      method: 'GET',
    });
  },

  post<TData = unknown>(path: string, options: ApiMethodOptions<TData> = {}): Promise<TData> {
    return apiRequest(path, {
      ...options,
      method: 'POST',
    });
  },

  put<TData = unknown>(path: string, options: ApiMethodOptions<TData> = {}): Promise<TData> {
    return apiRequest(path, {
      ...options,
      method: 'PUT',
    });
  },

  patch<TData = unknown>(path: string, options: ApiMethodOptions<TData> = {}): Promise<TData> {
    return apiRequest(path, {
      ...options,
      method: 'PATCH',
    });
  },

  delete<TData = unknown>(path: string, options: ApiMethodOptions<TData> = {}): Promise<TData> {
    return apiRequest(path, {
      ...options,
      method: 'DELETE',
    });
  },
};
