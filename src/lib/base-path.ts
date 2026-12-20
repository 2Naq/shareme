export const BASE_PATH = "/shareme";
export const SITE_URL = "https://2naq.github.io";
export const FULL_SITE_URL = `${SITE_URL}${BASE_PATH}`;

/**
 * Prepends Next.js `basePath` (`/shareme`) to root-relative static asset paths
 * (`<img>`, `<svg>`, `<link>`, fetch to static files) without double-prefixing.
 * NOTE: Do NOT use this on Next.js `<Link href="...">` or `router.push(...)`,
 * as Next.js automatically prepends `basePath` to router links.
 */
export function withBasePath(path?: string | null): string {
  if (!path) return "";
  const str = String(path).trim();
  if (!str) return "";
  if (/^(https?:|data:|blob:|mailto:|tel:|#|javascript:)/i.test(str)) {
    return str;
  }
  const normalized = str.startsWith("/") ? str : `/${str}`;
  if (normalized === BASE_PATH || normalized.startsWith(`${BASE_PATH}/`)) {
    return normalized;
  }
  return `${BASE_PATH}${normalized}`;
}

/**
 * Strips leading `/shareme` if present so internal routes stay normalized
 * for Next.js `<Link href="...">`.
 */
export function stripBasePath(path?: string | null): string {
  if (!path) return "/";
  const str = String(path).trim();
  if (str === BASE_PATH || str === `${BASE_PATH}/`) return "/";
  if (str.startsWith(`${BASE_PATH}/`)) {
    return str.slice(BASE_PATH.length);
  }
  return str;
}
