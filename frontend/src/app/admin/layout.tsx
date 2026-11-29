import type { Metadata } from "next";

import { DashboardShell } from "@/components/shared/dashboard-shell";
import { ADMIN_NAV } from "@/components/shared/nav-config";
import { AuthHydrator } from "@/features/auth/auth-hydrator";
import { requireRole } from "@/features/auth/server";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin · Wayfare" }, robots: { index: false } };

/** Admin area: server-guarded (ACC-11). Pages below render inside the sidebar shell. */
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const user = await requireRole("/admin", ["admin"]);
  return (
    <AuthHydrator user={user}>
      <DashboardShell title="Administration" nav={ADMIN_NAV}>
        {children}
      </DashboardShell>
    </AuthHydrator>
  );
}
