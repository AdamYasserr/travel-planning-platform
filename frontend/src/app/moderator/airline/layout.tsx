import type { Metadata } from "next";

import { DashboardShell } from "@/components/shared/dashboard-shell";
import { AIRLINE_NAV } from "@/components/shared/nav-config";
import { AuthHydrator } from "@/features/auth/auth-hydrator";
import { requireRole } from "@/features/auth/server";

export const metadata: Metadata = { title: { default: "Airline", template: "%s · Airline · Wayfare" }, robots: { index: false } };

/** Airline moderator area (manages exactly one airline). Server-guarded; the backend checks ownership too. */
export default async function AirlineModeratorLayout({ children }: LayoutProps<"/moderator/airline">) {
  // Only the moderator linked to an airline (airlineId/hotelId from /auth/me); anyone else gets /403.
  const user = await requireRole("/moderator/airline", ["airline_moderator"]);
  return (
    <AuthHydrator user={user}>
      <DashboardShell title="Airline" nav={AIRLINE_NAV}>
        {children}
      </DashboardShell>
    </AuthHydrator>
  );
}
