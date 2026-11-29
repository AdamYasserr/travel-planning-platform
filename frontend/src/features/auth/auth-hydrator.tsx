import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";

import { ME_QUERY_KEY } from "./query-keys";
import type { CurrentUser } from "./types";

/**
 * Server Component. Seeds the client auth cache with the user a server guard already loaded, so private
 * pages render the signed-in UI without waiting for a second GET /api/auth/me.
 */
export function AuthHydrator({ user, children }: { user: CurrentUser; children: ReactNode }) {
  const queryClient = new QueryClient();
  queryClient.setQueryData(ME_QUERY_KEY, user);
  return <HydrationBoundary state={dehydrate(queryClient)}>{children}</HydrationBoundary>;
}
