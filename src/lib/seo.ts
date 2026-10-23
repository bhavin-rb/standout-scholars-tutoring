/**
 * The deployed origin, used for the canonical link, Open Graph URLs and the
 * JSON-LD `@id` values.
 *
 * `__SITE_URL__` is injected by `vite.config.ts` from Vercel's build
 * environment (`VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL`). When it is
 * empty — a local build — the origin the page was served from is used.
 */

declare const __SITE_URL__: string;

export function canonicalUrl(): string {
  const base = __SITE_URL__ || (typeof window !== 'undefined' ? window.location.origin : '');
  return base.replace(/\/$/, '');
}

/** Absolute URL for a path on this site. */
export function absoluteUrl(path: string): string {
  return `${canonicalUrl()}${path.startsWith('/') ? path : `/${path}`}`;
}
