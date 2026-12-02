import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PREFIXES = /^\/(dashboard|projects|admin)(\/|$)/;
const AUTH_ROUTES = /^\/(login|forgot-password|reset-password)(\/|$)/;

/**
 * Next.js 16 request gate (replaces middleware.ts).
 * Checks presence of HttpOnly session cookies for fast edge/node routing;
 * cryptographic verification happens in Server Components and API routes.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSessionCookie =
    request.cookies.has("bm_access") || request.cookies.has("bm_refresh");

  if (PROTECTED_PREFIXES.test(pathname) && !hasSessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (AUTH_ROUTES.test(pathname) && hasSessionCookie) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/).*)"],
};
