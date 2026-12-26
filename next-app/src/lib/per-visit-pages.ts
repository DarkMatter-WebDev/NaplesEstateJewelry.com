/**
 * Pages saved ready-made cannot read the address's `?…` part, so the few links that
 * need it are answered by a per-visit twin (2026-12-25 (16)). The address in the
 * browser does not change. Used by proxy.ts before the locale rewrite.
 */
export function perVisitPath(pathname: string, params: URLSearchParams): string | null {
  const path = pathname.replace(/\/$/, '');
  if (params.get('returnTo') && /^(?:\/e[ns])?\/shop\/[^/]+$/.test(path)) return `${path}/return`;
  if (params.get('item') && /^(?:\/e[ns])?\/contact$/.test(path)) return `${path}/item`;
  return null;
}
