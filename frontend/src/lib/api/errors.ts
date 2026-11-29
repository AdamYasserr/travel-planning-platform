/**
 * Backend error bodies (NestJS):
 *   { statusCode, error, message: string | string[], errors?: [{ field, messages[] }], lockedUntil?, retryAfterSeconds? }
 * ApiError keeps all of it so pages can show the backend's own words.
 */
export interface ApiFieldError {
  field: string;
  messages: string[];
}

interface ApiErrorBody {
  statusCode?: number;
  error?: string;
  message?: string | string[];
  errors?: ApiFieldError[];
  lockedUntil?: string;
  retryAfterSeconds?: number;
}

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: ApiFieldError[];
  readonly lockedUntil?: string;
  readonly retryAfterSeconds?: number;

  constructor(status: number, body: unknown) {
    const parsed = isErrorBody(body) ? body : {};
    super(messageOf(status, parsed));
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = Array.isArray(parsed.errors) ? parsed.errors : [];
    this.lockedUntil = parsed.lockedUntil;
    this.retryAfterSeconds = parsed.retryAfterSeconds;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/** Shown when the request never reached the backend. */
export const NETWORK_ERROR_MESSAGE = "We could not reach the server. Check your connection and try again.";

export function errorMessage(error: unknown): string {
  if (isApiError(error)) return error.message;
  if (error instanceof TypeError) return NETWORK_ERROR_MESSAGE;
  return "Something went wrong. Please try again.";
}

function isErrorBody(body: unknown): body is ApiErrorBody {
  return typeof body === "object" && body !== null;
}

function messageOf(status: number, body: ApiErrorBody): string {
  if (Array.isArray(body.message)) return body.message.join(". ");
  if (body.message && !(body.message === "Validation failed" && body.errors?.length)) return body.message;
  if (body.errors?.length) return "Some fields need attention. Fix them and try again.";
  if (status === 403) return "You do not have access to this.";
  if (status === 404) return "We could not find what you were looking for.";
  if (status >= 500) return "The server had a problem. Please try again in a moment.";
  return body.error ?? "Something went wrong. Please try again.";
}
