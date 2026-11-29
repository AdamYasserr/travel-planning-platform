"use client";

import { ApiError } from "./errors";
import { apiPath, jsonInit, readBody, type HttpMethod, type RequestOptions } from "./shared";

/**
 * Browser API client. Calls same-origin /api/* (Next rewrites it to the backend) with the httpOnly cookies.
 * On a 401 it refreshes the session once (POST /api/auth/refresh) and retries; if that fails it sends the
 * user to /login?next=<current path>. It never reads or stores tokens.
 */
export interface ClientRequestOptions extends RequestOptions {
  /** Default true. Set false when a 401 is an expected answer (e.g. probing whether the user is signed in). */
  redirectOnUnauthorized?: boolean;
}

/** Routes whose 401 means "wrong input", not "session expired": never refresh or redirect on them. */
const NO_REFRESH_PATHS = [
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
  "/auth/change-password",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/verify-email",
];

const MUST_CHANGE_PASSWORD_HINT = "temporary password";

let refreshing: Promise<boolean> | null = null;
/** When the last successful refresh finished (ms since epoch). */
let lastRefreshAt = 0;

/**
 * Exactly one refresh for a burst of 401s:
 *  - while a refresh is running, every other 401 waits for that same promise;
 *  - a request that was SENT before the last successful refresh finished just retries with the new
 *    cookie instead of refreshing again (the backend rotates refresh tokens, so a second refresh with
 *    the old token would fail and end the session).
 */
function refreshSession(sentAt: number): Promise<boolean> {
  if (refreshing) return refreshing;
  if (lastRefreshAt > sentAt) return Promise.resolve(true);
  refreshing = fetch(apiPath("/auth/refresh"), { method: "POST", credentials: "include", cache: "no-store" })
    .then((response) => {
      if (response.ok) lastRefreshAt = Date.now();
      return response.ok;
    })
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

export function loginRedirectUrl(reason?: "expired"): string {
  const next = `${window.location.pathname}${window.location.search}`;
  const params = new URLSearchParams({ next });
  if (reason) params.set("reason", reason);
  return `/login?${params.toString()}`;
}

async function request<T>(method: HttpMethod, path: string, options: ClientRequestOptions = {}): Promise<T> {
  const url = apiPath(path, options.query);
  const send = () => fetch(url, { ...jsonInit(method, options), credentials: "include", cache: "no-store" });

  const sentAt = Date.now();
  let response = await send();
  const canRefresh = !NO_REFRESH_PATHS.includes(path);

  // One retry at most, after the shared refresh.
  if (response.status === 401 && canRefresh && (await refreshSession(sentAt))) {
    response = await send();
  }

  if (response.ok) return (await readBody(response)) as T;

  const error = new ApiError(response.status, await readBody(response));

  if (response.status === 401 && canRefresh && options.redirectOnUnauthorized !== false) {
    window.location.assign(loginRedirectUrl("expired"));
  } else if (
    response.status === 403 &&
    error.message.includes(MUST_CHANGE_PASSWORD_HINT) &&
    window.location.pathname !== "/change-password"
  ) {
    // Full reload on purpose: nothing else may run until the temporary password is changed.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/change-password?forced=1");
  }
  throw error;
}

export const api = {
  get: <T>(path: string, options?: ClientRequestOptions) => request<T>("GET", path, options),
  post: <T>(path: string, body?: unknown, options?: ClientRequestOptions) => request<T>("POST", path, { ...options, body }),
  patch: <T>(path: string, body?: unknown, options?: ClientRequestOptions) => request<T>("PATCH", path, { ...options, body }),
  put: <T>(path: string, body?: unknown, options?: ClientRequestOptions) => request<T>("PUT", path, { ...options, body }),
  delete: <T>(path: string, body?: unknown, options?: ClientRequestOptions) => request<T>("DELETE", path, { ...options, body }),
};
