import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";
import { DashboardView } from "@/features/airline-moderator/components/dashboard-view";

export const metadata: Metadata = { title: "Airline dashboard" };

export default function ModeratorAirlinePage() {
  return (
    <>
      <PageHeader title="Airline dashboard" description="Your flights, seats and policies at a glance." />
      <DashboardView />
    </>
  );
}