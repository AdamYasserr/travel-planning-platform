import { NextResponse, type NextRequest } from "next/server";

import { BACKEND_ORIGIN } from "@/lib/api/backend-origin";

/**
 * Next 16 "proxy" (formerly middleware.ts). Two optimistic jobs, before any page renders:
 *  1. Session refresh: the access cookie lives 15 min; when it is gone but the refresh cookie is still there,
 *     call POST /api/auth/refresh once and pass the new cookies to both the browser and this render.
 *  2. Route protection: a visitor with no session who opens a protected prefix goes to /login?next=<path>.
 * Real authorisation stays on the backend and in the server layout guards (requireUser / requireRole).
 */

/** Add your private route prefixes here (and guard the layout with requireUser / requireRole). */
export const PROTECTED_PREFIXES = [
  "/profile",
  "/notifications",
  "/change-password",
  "/admin",
  "/moderator",
  "/bookings",
  "/checkout",
  "/payments",
];

const ACCESS_COOKIE = "access_token";
const REFRESH_COOKIE = "refresh_token";

const isProtected = (pathname: string) =>
  PROTECTED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

function loginRedirect(request: NextRequest, reason?: "expired"): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  url.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  if (reason) url.searchParams.set("reason", reason);
  return NextResponse.redirect(url);
}

/** "name=value; Path=/; HttpOnly" -> ["name", "value"] */
function cookiePair(setCookie: string): [string, string] | null {
  const [pair] = setCookie.split(";");
  const index = pair.indexOf("=");
  return index > 0 ? [pair.slice(0, index).trim(), pair.slice(index + 1).trim()] : null;
}

/**
 * Single-flight refresh. Several page requests (navigation plus prefetches) can arrive together with the
 * same expired session. The backend rotates the refresh token, so only the first refresh may reach it;
 * the others wait for it and reuse its new cookies. Results are kept for a few seconds, in memory only.
 */
const REUSE_MS = 30 * 1000;
const inflight = new Map<string, { promise: Promise<string[] | null>; at: number }>();

function refreshSession(request: NextRequest, refreshToken: string): Promise<string[] | null> {
  const now = Date.now();
  for (const [key, entry] of inflight) if (now - entry.at > REUSE_MS) inflight.delete(key);

  const existing = inflight.get(refreshToken);
  if (existing) return existing.promise;

  const promise = fetch(`${BACKEND_ORIGIN}/api/auth/refresh`, {
    method: "POST",
    headers: { Cookie: request.headers.get("cookie") ?? "" },
    cache: "no-store",
  })
    .then((response) => (response.ok ? response.headers.getSetCookie() : null))
    .catch(() => null);
  inflight.set(refreshToken, { promise, at: now });
  return promise;
}

export async function proxy(request: NextRequest) {
  const hasAccess = request.cookies.has(ACCESS_COOKIE);
  const protectedRoute = isProtected(request.nextUrl.pathname);

  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  if (!hasAccess && refreshToken) {
    const setCookies = await refreshSession(request, refreshToken);

    if (!setCookies) {
      // Refresh token expired, revoked or idle for 30 min: drop it so the next request is a clean guest.
      const response = protectedRoute ? loginRedirect(request, "expired") : NextResponse.next();
      response.cookies.delete(REFRESH_COOKIE);
      return response;
    }

    // Let this render see the new cookies, and hand them to the browser.
    const forwarded = new Map(request.cookies.getAll().map((c) => [c.name, c.value]));
    for (const header of setCookies) {
      const pair = cookiePair(header);
      if (pair) forwarded.set(pair[0], pair[1]);
    }
    const headers = new Headers(request.headers);
    headers.set(
      "cookie",
      [...forwarded].map(([name, value]) => `${name}=${value}`).join("; "),
    );
    const response = NextResponse.next({ request: { headers } });
    for (const header of setCookies) response.headers.append("set-cookie", header);
    return response;
  }

  if (protectedRoute && !hasAccess) return loginRedirect(request);

  return NextResponse.next();
}

export const config = {
  // Pages only: skip the API rewrite, Next internals and static files.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)"],
};
