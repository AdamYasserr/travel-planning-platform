import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

/** Local backend used when BACKEND_URL is not set (the one default in the frontend). */
const LOCAL_BACKEND = "http://localhost:3000";

/**
 * The ONLY place that reads BACKEND_URL (server-only, never sent to the browser).
 * - The browser always calls same-origin /api/*; the rewrite below forwards it to the backend.
 * - Server code gets the same value through `CONTOUR_BACKEND_ORIGIN` (src/lib/api/backend-origin.ts).
 * The value is baked in at build time, so set BACKEND_URL before `next build` for any deployment.
 */
function backendUrl(phase: string): string {
  const value = process.env.BACKEND_URL?.trim();
  if (value) return value.replace(/\/+$/, "");
  if (phase === PHASE_PRODUCTION_BUILD) {
    process.stderr.write(`BACKEND_URL is not set: this build will call ${LOCAL_BACKEND}.\n`);
  }
  return LOCAL_BACKEND;
}

export default function config(phase: string): NextConfig {
  const backend = backendUrl(phase);
  return {
    env: { CONTOUR_BACKEND_ORIGIN: backend },
    turbopack: {
      rules: {
        "*.css": {
          loaders: ["@tailwindcss/turbopack"],
          as: "*.css",
        },
      },
    },
    async rewrites() {
      return [{ source: "/api/:path*", destination: `${backend}/api/:path*` }];
    },
  };
}
