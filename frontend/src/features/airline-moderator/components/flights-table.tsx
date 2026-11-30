"use client";

import Link from "next/link";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState, QueryState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { referenceApi } from "@/lib/api/reference";
import { formatInAirportTz } from "@/lib/dates";

import { listAirlineFlights } from "../api";
import type { Flight } from "../types";
import { FlightStatusBadge } from "./flight-status-badge";

/** IATA code -> IANA time zone, looked up from the airports reference data. */
function useAirportZones(codes: string[]) {
  const unique = [...new Set(codes)].sort();
  return useQuery({
    queryKey: ["airline-moderator", "airport-zones", unique],
    enabled: unique.length > 0,
    staleTime: 60 * 60 * 1000,
    queryFn: async () => {
      const entries = await Promise.all(
        unique.map(async (code) => {
          const { items } = await referenceApi.airports({ search: code, limit: 5 });
          return [code, items.find((a) => a.iataCode === code)?.timeZone] as const;
        }),
      );
      const zones: Record<string, string> = {};
      for (const [code, zone] of entries) if (zone) zones[code] = zone;
      return zones;
    },
  });
}

export function FlightsTable() {
  const [page, setPage] = useState(1);
  const flights = useQuery({
    queryKey: ["airline-moderator", "flights", page],
    queryFn: () => listAirlineFlights(page),
    placeholderData: keepPreviousData,
  });
  const zones = useAirportZones(
    flights.data?.items.flatMap((f) => [f.departureAirport, f.arrivalAirport]) ?? [],
  );

  /** GEN-06: always the airport's own local time; never show a guess while the zone is loading. */
  const localTime = (utc: string, code: string) => {
    const zone = zones.data?.[code];
    if (zone) return formatInAirportTz(utc, zone, { withZone: true });
    return zones.isError || zones.isSuccess ? "Time zone unavailable" : "…";
  };

  const columns: DataTableColumn<Flight>[] = [
    { key: "number", header: "Flight", cell: (f) => <span className="font-semibold">{f.flightNumber}</span> },
    { key: "route", header: "Route", cell: (f) => `${f.departureAirport} → ${f.arrivalAirport}` },
    {
      key: "departs",
      header: "Departs (local)",
      cell: (f) => <span className="tabular">{localTime(f.departureTime, f.departureAirport)}</span>,
    },
    {
      key: "arrives",
      header: "Arrives (local)",
      cell: (f) => <span className="tabular">{localTime(f.arrivalTime, f.arrivalAirport)}</span>,
    },
    { key: "status", header: "Status", cell: (f) => <FlightStatusBadge status={f.status} /> },
    {
      key: "actions",
      header: "Actions",
      cell: (f) => (
        <div className="flex flex-wrap gap-2">
          {f.status === "Scheduled" ? (
            <Button asChild size="sm" variant="secondary">
              <Link href={`/moderator/airline/flights/${f._id}`}>Edit</Link>
            </Button>
          ) : (
            <Button size="sm" variant="secondary" disabled title="Only Scheduled flights can be edited">
              Edit
            </Button>
          )}
          <Button asChild size="sm" variant="outline">
            <Link href={`/moderator/airline/flights/${f._id}/bookings`}>Bookings</Link>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <p className="text-caption text-ink-muted">
        Times are shown in each airport&apos;s local time. Only Scheduled flights can be edited or cancelled.
      </p>
      <QueryState
        query={flights}
        isEmpty={(d) => d.items.length === 0}
        empty={
          <EmptyState
            title="No flights yet"
            description="Create your first flight to start taking bookings."
            action={
              <Button asChild>
                <Link href="/moderator/airline/flights/new">New flight</Link>
              </Button>
            }
          />
        }
      >
        {(data) => (
          <>
            <DataTable caption="Your airline's flights" rows={data.items} getRowId={(f) => f._id} columns={columns} />
            <Pagination page={data.page} pages={data.pages} onPageChange={setPage} />
          </>
        )}
      </QueryState>
    </div>
  );
}