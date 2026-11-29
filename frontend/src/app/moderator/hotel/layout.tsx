import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { DashboardShell } from "@/components/shared/dashboard-shell";
import { HOTEL_NAV } from "@/components/shared/nav-config";
import { AuthHydrator } from "@/features/auth/auth-hydrator";
import { canUseModeratorArea } from "@/features/auth/roles";
import { requireUser } from "@/features/auth/server";

export const metadata: Metadata = { title: { default: "Hotel", template: "%s · Hotel · Contour" }, robots: { index: false } };

/** Hotel moderator area (manages exactly one hotel). Server-guarded; the backend checks ownership too. */
export default async function HotelModeratorLayout({ children }: LayoutProps<"/moderator/hotel">) {
  const user = await requireUser("/moderator/hotel");
  if (!canUseModeratorArea(user, "hotel")) redirect("/403");
  return (
    <AuthHydrator user={user}>
      <DashboardShell title="Hotel" nav={HOTEL_NAV}>
        {children}
      </DashboardShell>
    </AuthHydrator>
  );
}
