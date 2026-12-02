/**
 * Ensures post-login redirects only target safe internal relative paths.
 * Prevents open-redirect vulnerabilities (`//evil.com`, `https://...`).
 */
export function sanitizeRedirectPath(rawPath: string | undefined, fallback = "/dashboard"): string {
  if (!rawPath) return fallback;
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return fallback;
  }
  return trimmed;
}
