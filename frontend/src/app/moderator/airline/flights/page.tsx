import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { FlightsTable } from "@/features/airline-moderator/components/flights-table";

export const metadata: Metadata = { title: "Flights" };

export default function ModeratorAirlineFlightsPage() {
  return (
    <>
      <PageHeader
        title="Flights"
        description="Every flight your airline operates."
        actions={
          <Button asChild>
            <Link href="/moderator/airline/flights/new">New flight</Link>
          </Button>
        }
      />
      <FlightsTable />
    </>
  );
}