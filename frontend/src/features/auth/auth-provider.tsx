"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";

import { isApiError } from "@/lib/api/errors";

import { authApi } from "./api";
import { ME_QUERY_KEY } from "./query-keys";
import { roleOf, type ResolvedRole } from "./roles";
import type { CurrentUser } from "./types";
import { IdleWarningDialog } from "./components/idle-warning-dialog";
import { useIdleLogout } from "./use-idle-logout";

type AuthStatus = "loading" | "authenticated" | "guest";
export type SignOutReason = "expired" | "deactivated" | "password-changed";

interface AuthContextValue {
  user: CurrentUser | null;
  role: ResolvedRole;
  status: AuthStatus;
  /** Replace the cached user after a profile change. */
  setUser: (user: CurrentUser | null) => void;
  /** Re-read GET /api/auth/me. */
  refresh: () => Promise<unknown>;
  /** Logs out on the backend (cookies cleared) and goes to /login with an optional reason banner. */
  signOut: (reason?: SignOutReason) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function fetchMe(): Promise<CurrentUser | null> {
  try {
    return (await authApi.me()).user;
  } catch (error) {
    if (isApiError(error) && (error.status === 401 || error.status === 403)) return null;
    throw error;
  }
}

/** ACC-19: the current user comes only from GET /api/auth/me (httpOnly cookies). Nothing is kept in JS storage. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();

  const { data, isPending, refetch } = useQuery({
    queryKey: ME_QUERY_KEY,
    queryFn: fetchMe,
    staleTime: 5 * 60 * 1000,
  });

  const user = data ?? null;
  const status: AuthStatus = isPending ? "loading" : user ? "authenticated" : "guest";

  const setUser = useCallback(
    (next: CurrentUser | null) => queryClient.setQueryData(ME_QUERY_KEY, next),
    [queryClient],
  );

  const signOut = useCallback(
    async (reason?: SignOutReason) => {
      try {
        await authApi.logout();
      } finally {
        queryClient.clear();
        const params = new URLSearchParams();
        if (reason) params.set("reason", reason);
        if (reason === "expired") params.set("next", window.location.pathname + window.location.search);
        const qs = params.toString();
        // Full reload on purpose: drops every cached query and in-memory state of the old session.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign(`/login${qs ? `?${qs}` : ""}`);
      }
    },
    [queryClient],
  );

  // ACC-07a / ACC-13: a pending temporary password blocks everything until it is changed.
  useEffect(() => {
    if (user?.mustChangePassword && pathname !== "/change-password") {
      router.replace("/change-password?forced=1");
    }
  }, [user?.mustChangePassword, pathname, router]);

  // ACC-06: 30 minutes without user activity signs the user out ("session expired", back to ?next= after login).
  const idle = useIdleLogout(status === "authenticated", () => void signOut("expired"));

  const value = useMemo<AuthContextValue>(
    () => ({ user, role: roleOf(user), status, setUser, refresh: refetch, signOut }),
    [user, status, setUser, refetch, signOut],
  );

  return (
    <AuthContext value={value}>
      {children}
      <IdleWarningDialog
        open={idle.warning}
        secondsLeft={idle.secondsLeft}
        onStay={() => {
          idle.stay();
          // A deliberate request so the backend's own idle clock is reset too.
          void refetch();
        }}
        onSignOut={() => void signOut()}
      />
    </AuthContext>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}

/** The UI role: "guest" | "user" | "admin" | "airline_moderator" | "hotel_moderator" | "moderator_unlinked". */
export function useRole(): ResolvedRole {
  return useAuth().role;
}
