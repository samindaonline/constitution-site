/**
 * Builds an absolute public URL respecting Vite's configured BASE_URL
 * (works on both root domains "/" and GitHub Pages subpaths "/repo-name/").
 */
export function buildPublicUrl(routePath: string): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  const normalizedRoute = routePath.startsWith('/') ? routePath : `/${routePath}`;
  return `${origin}${base}${normalizedRoute}`;
}
