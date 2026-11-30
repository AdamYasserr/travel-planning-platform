"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";

import { ErrorState, LoadingState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/auth-provider";

import {
  FLIGHT_LIST_ENDPOINT_EXISTS,
  getAirline,
  getBaggagePolicy,
  getCancellationPolicy,
  getFlight,
  listAirlineFlights,
} from "../api";
import { FlightStatusBadge } from "./flight-status-badge";

function Tile({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-card bg-surface p-5">
      <p className="text-caption text-ink-muted">{label}</p>
      <p className="tabular text-headline font-bold text-ink">{value}</p>
      {note ? <p className="text-caption text-ink-muted">{note}</p> : null}
    </div>
  );
}

/** Seats are low when 10% or less of a cabin is left. */
const isLow = (remaining: number, total: number) => total > 0 && remaining / total <= 0.1;

/** Dashboard home: upcoming flights, cabins with low seats, and policy status. Existing endpoints only. */
export function DashboardView() {
  const { user } = useAuth();
  const airlineId = user?.airlineId ?? null;

  const airline = useQuery({
    queryKey: ["airline-moderator", "airline", airlineId],
    queryFn: () => getAirline(airlineId as string),
    enabled: !!airlineId,
  });
  const baggage = useQuery({
    queryKey: ["airline-moderator", "baggage-policy", airlineId],
    queryFn: () => getBaggagePolicy(airlineId as string),
    enabled: !!airlineId,
  });
  const cancellation = useQuery({
    queryKey: ["airline-moderator", "cancellation-policy", airlineId],
    queryFn: () => getCancellationPolicy(airlineId as string),
    enabled: !!airlineId,
  });
  const flights = useQuery({
    queryKey: ["airline-moderator", "flights", 1],
    queryFn: () => listAirlineFlights(1),
    enabled: !!airlineId,
  });

  const upcoming = (flights.data?.items ?? [])
    .filter((f) => f.status === "Scheduled" && new Date(f.departureTime) > new Date())
    .sort((a, b) => a.departureTime.localeCompare(b.departureTime));
  const nextIds = upcoming.slice(0, 5).map((f) => f._id);

  // Real flight ids only: the sample list has fake ids, so this waits for the list endpoint.
  const seats = useQuery({
    queryKey: ["airline-moderator", "dashboard-seats", nextIds],
    enabled: FLIGHT_LIST_ENDPOINT_EXISTS && nextIds.length > 0,
    queryFn: async () => {
      const results = await Promise.allSettled(nextIds.map((id) => getFlight(id)));
      return results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
    },
  });
  const lowCabins = (seats.data ?? []).flatMap((flight) =>
    flight.cabins
      .filter((c) => isLow(c.seatsRemaining, c.totalSeats))
      .map((c) => ({ flightId: flight.id, flightNumber: flight.flightNumber, cabin: c.cabinClass, left: c.seatsRemaining })),
  );

  if (!airlineId) {
    return <p className="text-body text-ink-muted">Your account is not linked to an airline. Ask an administrator to link it.</p>;
  }
  if (airline.isPending || baggage.isPending || cancellation.isPending) return <LoadingState label="Loading dashboard" />;
  if (airline.error || !airline.data) return <ErrorState error={airline.error} onRetry={() => void airline.refetch()} />;

  const baggageSet = !!baggage.data;
  const cancellationSet = !!cancellation.data && cancellation.data.tiers.length > 0;

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-wrap items-center gap-4 rounded-card bg-tint-sage p-6">
        <div className="flex flex-col gap-1">
          <p className="text-title font-semibold text-ink">
            {airline.data.name} ({airline.data.code})
          </p>
          <p className="text-body text-ink-muted">{airline.data.isActive ? "Active airline" : "This airline is deactivated and hidden from search."}</p>
        </div>
        <Button asChild variant="secondary">
          <Link href="/moderator/airline/profile">Edit profile</Link>
        </Button>
      </section>

      <section aria-label="Summary" className="grid gap-4 sm:grid-cols-3">
        <Tile
          label="Upcoming flights"
          value={flights.data ? String(upcoming.length) : "…"}
          note={FLIGHT_LIST_ENDPOINT_EXISTS ? "Among your latest 10 flights" : "Sample data until the flights list is available"}
        />
        <Tile
          label="Cabins with few seats"
          value={FLIGHT_LIST_ENDPOINT_EXISTS ? (seats.isPending ? "…" : String(lowCabins.length)) : "Not available yet"}
          note="10% or fewer seats left, among your next 5 flights"
        />
        <Tile
          label="Policies set"
          value={`${Number(baggageSet) + Number(cancellationSet)} of 2`}
          note="Baggage and cancellation"
        />
      </section>

      {!baggageSet || !cancellationSet ? (
        <section className="flex flex-wrap items-center gap-4 rounded-card bg-tint-sand p-6">
          <p className="text-body text-ink">
            {!baggageSet && !cancellationSet
              ? "Your baggage and cancellation policies are not set yet."
              : !baggageSet
                ? "Your baggage policy is not set yet."
                : "Your cancellation policy is not set yet. Until you add tiers, cancellations get no refund."}
          </p>
          <Button asChild>
            <Link href="/moderator/airline/policies">Set policies</Link>
          </Button>
        </section>
      ) : null}

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-title font-semibold text-ink">Next flights</h2>
          <Button asChild>
            <Link href="/moderator/airline/flights/new">New flight</Link>
          </Button>
        </div>
        {flights.error ? (
          <ErrorState error={flights.error} onRetry={() => void flights.refetch()} />
        ) : upcoming.length === 0 ? (
          <p className="text-body text-ink-muted">No upcoming flights. Create one to start taking bookings.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {upcoming.slice(0, 5).map((f) => (
              <li key={f._id} className="flex flex-wrap items-center gap-3 rounded-field bg-surface px-4 py-3">
                <span className="font-semibold">{f.flightNumber}</span>
                <span className="text-ink-muted">
                  {f.departureAirport} → {f.arrivalAirport}
                </span>
                <FlightStatusBadge status={f.status} />
                <Button asChild size="sm" variant="outline" className="ml-auto">
                  <Link href={`/moderator/airline/flights/${f._id}`}>Open</Link>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {lowCabins.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-title font-semibold text-ink">Cabins running low</h2>
          <ul className="flex flex-col gap-2">
            {lowCabins.map((c) => (
              <li key={`${c.flightId}-${c.cabin}`} className="flex flex-wrap items-center gap-3 rounded-field bg-warning-tint px-4 py-3 text-warning-ink">
                <span className="font-semibold">{c.flightNumber}</span>
                <span>
                  {c.cabin}: {c.left} seat{c.left === 1 ? "" : "s"} left
                </span>
                <Button asChild size="sm" variant="outline" className="ml-auto">
                  <Link href={`/moderator/airline/flights/${c.flightId}`}>Open</Link>
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}