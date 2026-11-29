import "server-only";

/**
 * Backend origin for server code (Server Components, Route Handlers, src/proxy.ts).
 * Resolved once in next.config.ts from BACKEND_URL; never import this from a Client Component.
 */
export const BACKEND_ORIGIN = process.env.CONTOUR_BACKEND_ORIGIN as string;
