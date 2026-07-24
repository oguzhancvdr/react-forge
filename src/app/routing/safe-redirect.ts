import { paths } from './paths';

const INTERNAL_ORIGIN = 'https://internal.invalid';

export function getSafeRedirectTo(value: string | null, fallback = paths.app.root): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
    return fallback;
  }

  try {
    const url = new URL(value, INTERNAL_ORIGIN);

    if (url.origin !== INTERNAL_ORIGIN) {
      return fallback;
    }

    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
