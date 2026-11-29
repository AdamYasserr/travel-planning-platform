import type { AppRole, CurrentUser } from "./types";

/**
 * Maps the backend user to a UI role. The backend has one "moderator" role; the airline/hotel split comes
 * from airlineId / hotelId. Until /auth/me returns those, a moderator resolves to "moderator_unlinked"
 * and is sent to /moderator to pick a dashboard (the backend still enforces which one they may use).
 */
export type ResolvedRole = AppRole | "moderator_unlinked";

export function roleOf(user: CurrentUser | null | undefined): ResolvedRole {
  if (!user) return "guest";
  if (user.role === "admin") return "admin";
  if (user.role === "moderator") {
    if (user.airlineId) return "airline_moderator";
    if (user.hotelId) return "hotel_moderator";
    return "moderator_unlinked";
  }
  return "user";
}

/** ACC-19: where each role lands after login. */
export const ROLE_HOME: Record<ResolvedRole, string> = {
  guest: "/",
  user: "/",
  admin: "/admin",
  airline_moderator: "/moderator/airline",
  hotel_moderator: "/moderator/hotel",
  moderator_unlinked: "/moderator",
};

export function homeFor(user: CurrentUser | null | undefined): string {
  return ROLE_HOME[roleOf(user)];
}

/**
 * ACC-10: only same-site relative paths are accepted as ?next= (no "//evil.com", no "https://...").
 * Returns null when next is missing or unsafe.
 */
export function safeNext(next: string | null | undefined): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return null;
  if (next.startsWith("/login") || next.startsWith("/register")) return null;
  return next;
}

/** Where to go after login: ?next= when it is safe, otherwise the role's home. */
export function afterLoginPath(user: CurrentUser, next: string | null | undefined): string {
  if (user.mustChangePassword) return "/change-password?forced=1";
  return safeNext(next) ?? homeFor(user);
}

/** Moderator dashboards accept the linked moderator, and any moderator while the link is unknown. */
export function canUseModeratorArea(user: CurrentUser, area: "airline" | "hotel"): boolean {
  const role = roleOf(user);
  if (role === "moderator_unlinked") return true;
  return area === "airline" ? role === "airline_moderator" : role === "hotel_moderator";
}
