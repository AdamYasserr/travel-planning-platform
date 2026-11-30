import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";
import { PoliciesView } from "@/features/airline-moderator/components/policies-view";

export const metadata: Metadata = { title: "Policies" };

export default function ModeratorAirlinePoliciesPage() {
  return (
    <>
      <PageHeader title="Policies" description="Baggage and cancellation rules for every flight of your airline." />
      <PoliciesView />
    </>
  );
}