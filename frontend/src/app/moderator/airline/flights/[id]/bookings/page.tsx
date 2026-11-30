import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";
import { FlightBookings } from "@/features/airline-moderator/components/flight-bookings";

export const metadata: Metadata = { title: "Flight bookings" };

export default async function FlightBookingsPage({ params }: PageProps<"/moderator/airline/flights/[id]/bookings">) {
  const { id } = await params;
  return (
    <>
      <PageHeader
        title="Flight bookings"
        description="Passengers booked on this flight."
        back={{ href: `/moderator/airline/flights/${id}`, label: "Back to flight" }}
      />
      <FlightBookings id={id} />
    </>
  );
}
