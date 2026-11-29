import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";
import { AuthHydrator } from "@/features/auth/auth-hydrator";
import { requireUser } from "@/features/auth/server";
import { NotificationList } from "@/features/notifications/components/notification-list";

export const metadata: Metadata = { title: "Notifications", robots: { index: false } };

/** GEN-01. Server guard, then a client list (polls every 60 s and on window focus). */
export default async function NotificationsPage() {
  const user = await requireUser("/notifications");
  return (
    <AuthHydrator user={user}>
      <div className="mx-auto flex w-full max-w-prose flex-col px-4 py-10">
        <PageHeader title="Notifications" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Notifications" }]} />
        <NotificationList />
      </div>
    </AuthHydrator>
  );
}
