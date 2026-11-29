/** Pieces shared by the browser client and the server helper. */
export type QueryValue = string | number | boolean | null | undefined;
export type Query = Record<string, QueryValue>;
export type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

export interface RequestOptions {
  query?: Query;
  body?: unknown;
  signal?: AbortSignal;
}

/** Builds "/api<path>?query" (path is the backend route without the /api prefix, e.g. "/auth/me"). */
export function apiPath(path: string, query?: Query): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") search.set(key, String(value));
  }
  const qs = search.toString();
  return `/api${path}${qs ? `?${qs}` : ""}`;
}

export function jsonInit(method: HttpMethod, options: RequestOptions): RequestInit {
  const headers: Record<string, string> = { Accept: "application/json" };
  let body: BodyInit | undefined;
  if (options.body instanceof FormData) {
    body = options.body;
  } else if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }
  return { method, headers, body, signal: options.signal };
}

/** Parses JSON when there is any, otherwise returns undefined (204, empty body, file downloads use raw fetch). */
export async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

/**
 * List shapes the backend uses today. Newer lists: { items, page, limit, total, pages }.
 * Reference data and airports: { items, pagination: { page, limit, totalItems, totalPages } }.
 */
export interface Page<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  pages: number;
}

interface ReferencePage<T> {
  items: T[];
  pagination: { page: number; limit: number; totalItems: number; totalPages: number };
}

/** Normalises either backend list shape to Page<T> so Pagination works the same everywhere. */
export function toPage<T>(data: Page<T> | ReferencePage<T>): Page<T> {
  if ("pagination" in data) {
    const p = data.pagination;
    return { items: data.items, page: p.page, limit: p.limit, total: p.totalItems, pages: p.totalPages };
  }
  return data;
}
