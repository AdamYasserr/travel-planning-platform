import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";
import { AirlineProfileView } from "@/features/airline-moderator/components/airline-profile-view";

export const metadata: Metadata = { title: "Airline profile" };

export default function ModeratorAirlineProfilePage() {
  return (
    <>
      <PageHeader title="Airline profile" description="How your airline appears to passengers." />
      <AirlineProfileView />
    </>
  );
}