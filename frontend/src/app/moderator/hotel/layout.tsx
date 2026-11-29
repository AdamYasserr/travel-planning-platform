import type { Metadata } from "next";

import { DashboardShell } from "@/components/shared/dashboard-shell";
import { HOTEL_NAV } from "@/components/shared/nav-config";
import { AuthHydrator } from "@/features/auth/auth-hydrator";
import { requireRole } from "@/features/auth/server";

export const metadata: Metadata = { title: { default: "Hotel", template: "%s · Hotel · Wayfare" }, robots: { index: false } };

/** Hotel moderator area (manages exactly one hotel). Server-guarded; the backend checks ownership too. */
export default async function HotelModeratorLayout({ children }: LayoutProps<"/moderator/hotel">) {
  // Only the moderator linked to an hotel (airlineId/hotelId from /auth/me); anyone else gets /403.
  const user = await requireRole("/moderator/hotel", ["hotel_moderator"]);
  return (
    <AuthHydrator user={user}>
      <DashboardShell title="Hotel" nav={HOTEL_NAV}>
        {children}
      </DashboardShell>
    </AuthHydrator>
  );
}
