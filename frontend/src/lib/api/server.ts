import "server-only";

import { cookies } from "next/headers";

import { BACKEND_ORIGIN } from "./backend-origin";
import { ApiError } from "./errors";
import { apiPath, jsonInit, readBody, type HttpMethod, type RequestOptions } from "./shared";

/**
 * Server Component / Route Handler helper. Talks to the backend directly (BACKEND_ORIGIN) and forwards the
 * incoming request's cookies, so private data is fetched as the signed-in user. Never cached.
 * Throws ApiError on any non-2xx answer (catch 401/403/404 where you want a special page).
 *
 * The session refresh for server rendering happens earlier, in src/proxy.ts, so Server Components
 * always see a fresh access cookie when the user still has a valid session.
 */

async function cookieHeader(): Promise<string> {
  const store = await cookies();
  return store
    .getAll()
    .map(({ name, value }) => `${name}=${encodeURIComponent(value)}`)
    .join("; ");
}

async function request<T>(method: HttpMethod, path: string, options: RequestOptions = {}): Promise<T> {
  const init = jsonInit(method, options);
  const response = await fetch(`${BACKEND_ORIGIN}${apiPath(path, options.query)}`, {
    ...init,
    headers: { ...(init.headers as Record<string, string>), Cookie: await cookieHeader() },
    cache: "no-store",
  });
  const body = await readBody(response);
  if (!response.ok) throw new ApiError(response.status, body);
  return body as T;
}

export const serverApi = {
  get: <T>(path: string, options?: RequestOptions) => request<T>("GET", path, options),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>("POST", path, { ...options, body }),
};

/**
 * Public data for static / ISR pages: no cookies are sent, so the response is safe to cache and share.
 * `revalidate` is in seconds (false = cache until the next deploy).
 */
export async function publicGet<T>(path: string, options: RequestOptions & { revalidate: number | false }): Promise<T> {
  const response = await fetch(`${BACKEND_ORIGIN}${apiPath(path, options.query)}`, {
    headers: { Accept: "application/json" },
    next: { revalidate: options.revalidate },
  });
  const body = await readBody(response);
  if (!response.ok) throw new ApiError(response.status, body);
  return body as T;
}
