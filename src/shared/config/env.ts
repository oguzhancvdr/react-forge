import * as z from 'zod';

function isValidApiBaseUrl(value: string): boolean {
  if (value.startsWith('/') && !value.startsWith('//')) {
    return true;
  }

  try {
    const url = new URL(value);

    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

const environmentSchema = z.object({
  VITE_API_URL: z.string().trim().min(1).default('/api').refine(isValidApiBaseUrl, {
    message: 'VITE_API_URL must be an HTTP URL or root-relative path.',
  }),
});

export type Environment = {
  apiBaseUrl: string;
};

let cachedEnvironment: Environment | undefined;

export function getEnvironment(): Environment {
  if (cachedEnvironment) {
    return cachedEnvironment;
  }

  const result = environmentSchema.safeParse(import.meta.env);

  if (!result.success) {
    throw new Error(`Invalid environment configuration:\n${z.prettifyError(result.error)}`);
  }

  const normalizedApiBaseUrl =
    result.data.VITE_API_URL === '/' ? '/' : result.data.VITE_API_URL.replace(/\/+$/, '');

  cachedEnvironment = Object.freeze({
    apiBaseUrl: normalizedApiBaseUrl,
  });

  return cachedEnvironment;
}
