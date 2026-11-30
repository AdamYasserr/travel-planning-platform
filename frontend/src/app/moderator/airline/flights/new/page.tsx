import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";
import { CreateFlightForm } from "@/features/airline-moderator/components/create-flight-form";

export const metadata: Metadata = { title: "New flight" };

export default function NewFlightPage() {
  return (
    <>
      <PageHeader
        title="New flight"
        description="Enter each time in the local time of its airport."
        back={{ href: "/moderator/airline/flights", label: "Back to flights" }}
      />
      <CreateFlightForm />
    </>
  );
}