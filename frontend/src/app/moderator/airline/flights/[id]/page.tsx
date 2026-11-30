import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";
import { FlightEditor } from "@/features/airline-moderator/components/flight-editor";

export const metadata: Metadata = { title: "Edit flight" };

export default async function EditFlightPage({ params }: PageProps<"/moderator/airline/flights/[id]">) {
  const { id } = await params;
  return (
    <>
      <PageHeader title="Edit flight" back={{ href: "/moderator/airline/flights", label: "Back to flights" }} />
      <FlightEditor id={id} />
    </>
  );
}