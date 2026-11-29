import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";

import { isApiError } from "@/lib/api/errors";
import { serverApi } from "@/lib/api/server";

import { roleOf, type ResolvedRole } from "./roles";
import type { CurrentUser, MeResponse } from "./types";

/** The signed-in user for this request, or null for a guest. Deduplicated per request. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  try {
    const { user } = await serverApi.get<MeResponse>("/auth/me");
    return user;
  } catch (error) {
    if (isApiError(error) && (error.status === 401 || error.status === 403)) return null;
    throw error;
  }
});

/**
 * Server-side guard for private layouts and pages (ACC-10, ACC-11).
 *   const user = await requireUser("/profile");
 * Guest -> /login?next=<path>. Pending temporary password -> /change-password (ACC-07a, ACC-13).
 */
export async function requireUser(currentPath: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(currentPath)}`);
  if (user.mustChangePassword) redirect("/change-password?forced=1");
  return user;
}

/** Like requireUser, and sends a signed-in user without one of the allowed roles to /403. */
export async function requireRole(currentPath: string, allowed: readonly ResolvedRole[]): Promise<CurrentUser> {
  const user = await requireUser(currentPath);
  if (!allowed.includes(roleOf(user))) redirect("/403");
  return user;
}
