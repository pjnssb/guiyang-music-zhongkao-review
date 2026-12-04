/**
 * Resolve a public asset path (e.g. `/media/foo.mp3`) against Vite's `BASE_URL`
 * so the app works both at `/` locally and under `/<repo>/` on GitHub Pages.
 */
export function assetUrl(path: string, base: string = import.meta.env.BASE_URL || '/'): string {
  if (!path) return path;
  if (/^(https?:|data:|blob:)/.test(path)) return path;
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = path.startsWith('/') ? path.slice(1) : path;
  return `${normalizedBase}${normalizedPath}`;
}
