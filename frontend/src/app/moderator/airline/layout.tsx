import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { DashboardShell } from "@/components/shared/dashboard-shell";
import { AIRLINE_NAV } from "@/components/shared/nav-config";
import { AuthHydrator } from "@/features/auth/auth-hydrator";
import { canUseModeratorArea } from "@/features/auth/roles";
import { requireUser } from "@/features/auth/server";

export const metadata: Metadata = { title: { default: "Airline", template: "%s · Airline · Contour" }, robots: { index: false } };

/** Airline moderator area (manages exactly one airline). Server-guarded; the backend checks ownership too. */
export default async function AirlineModeratorLayout({ children }: LayoutProps<"/moderator/airline">) {
  const user = await requireUser("/moderator/airline");
  if (!canUseModeratorArea(user, "airline")) redirect("/403");
  return (
    <AuthHydrator user={user}>
      <DashboardShell title="Airline" nav={AIRLINE_NAV}>
        {children}
      </DashboardShell>
    </AuthHydrator>
  );
}
