import Link from "next/link";
import { notFound } from "next/navigation";

import { ErrorState } from "@/components/shared/states";
import { ApiError } from "@/lib/api/errors";
import { publicGet } from "@/lib/api/server";

type FlightDetails = {
  id: string;
  flightNumber: string;
  status: string;
  bookable: boolean;
  airline: { name: string; code: string } | null;
  departure: {
    airport: { iata_code: string; name: string; city: string; time_zone: string };
    local: string;
    utcOffset: string;
    timeZone: string;
    utc: string;
  };
  arrival: {
    airport: { iata_code: string; name: string; city: string; time_zone: string };
    local: string;
    utcOffset: string;
    timeZone: string;
    utc: string;
  };
  durationMinutes: number;
  cabins: {
    id: string;
    cabinClass: string;
    price: number;
    currency: string;
    totalSeats: number;
    seatsRemaining: number;
    baggage: { freeBags: number; maxWeightPerBagKg: number };
  }[];
  cancellationPolicy: {
    description: string;
    tiers: { daysBeforeDeparture: number; refundPercentage: number }[];
  } | null;
  baggagePolicy: {
    carryOnAllowanceKg: number;
    checkedBaggageAllowanceKg: number;
    pricePerExtraBag: number;
    maxExtraBagsPerPassenger: number;
    currency: string;
  } | null;
};

function localTime(value: string, zone: string, offset: string) {
  return `${value.replace("T", " ").slice(0, 16)} · ${zone} (UTC${offset})`;
}

function FlightDetailsCard({ flight }: { flight: FlightDetails }) {
  return (
    <main className="mx-auto w-full max-w-5xl space-y-8 px-4 py-8">
      <Link
        href="/flights"
        className="text-sm font-medium text-action underline-offset-4 hover:underline"
      >
        ← Back to flight search
      </Link>

      <header className="space-y-2">
        <p className="text-sm text-ink-muted">
          {flight.airline?.name ?? "Airline"} · {flight.flightNumber}
        </p>
        <h1 className="text-3xl font-semibold text-ink">
          {flight.departure.airport.city} to {flight.arrival.airport.city}
        </h1>
        <p className="text-ink-muted">
          {flight.durationMinutes} minutes · {flight.status}
        </p>
      </header>

      <section
        aria-label="Flight times"
        className="grid gap-4 rounded-card bg-surface p-6 sm:grid-cols-2"
      >
        <div>
          <h2 className="font-semibold">Departure</h2>
          <p className="mt-2">{flight.departure.airport.name} ({flight.departure.airport.iata_code})</p>
          <p className="text-sm text-ink-muted">
            {localTime(flight.departure.local, flight.departure.timeZone, flight.departure.utcOffset)}
          </p>
          <p className="text-sm text-ink-muted">
            UTC: {new Date(flight.departure.utc).toISOString()}
          </p>
        </div>

        <div>
          <h2 className="font-semibold">Arrival</h2>
          <p className="mt-2">{flight.arrival.airport.name} ({flight.arrival.airport.iata_code})</p>
          <p className="text-sm text-ink-muted">
            {localTime(flight.arrival.local, flight.arrival.timeZone, flight.arrival.utcOffset)}
          </p>
          <p className="text-sm text-ink-muted">
            UTC: {new Date(flight.arrival.utc).toISOString()}
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Cabins and availability</h2>

        {flight.cabins.length === 0 ? (
          <p className="rounded-card bg-tint-sand p-5 text-ink-muted">
            No cabins are available for this flight.
          </p>
        ) : (
          <div className="space-y-3">
            {flight.cabins.map((cabin) => (
              <article key={cabin.id} className="rounded-card bg-surface p-5">
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">{cabin.cabinClass}</h3>
                    <p className="text-sm text-ink-muted">
                      {cabin.seatsRemaining} seats remaining
                    </p>
                  </div>
                  <p className="font-semibold">
                    {new Intl.NumberFormat(undefined, {
                      style: "currency",
                      currency: cabin.currency,
                    }).format(cabin.price)}
                  </p>
                </div>
                <p className="mt-3 text-sm text-ink-muted">
                  Baggage included: {cabin.baggage.freeBags} bag(s), up to{" "}
                  {cabin.baggage.maxWeightPerBagKg} kg each
                </p>
                {flight.bookable && cabin.seatsRemaining > 0 ? (
                <Link
                href={`/flights/${flight.id}/book?cabinId=${encodeURIComponent(cabin.id)}`}
                className="mt-4 inline-flex min-h-touch items-center justify-center rounded-pill bg-action px-5 font-semibold text-on-action hover:opacity-90"
                >
                 Continue with this cabin
                </Link>
                ) : (
                     <p className="mt-4 text-sm text-warning-ink">
                 This cabin is currently unavailable to book.
                    </p>
                    )}
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <article className="rounded-card bg-tint-sand p-5">
          <h2 className="font-semibold">Baggage policy</h2>
          {flight.baggagePolicy ? (
            <ul className="mt-3 space-y-1 text-sm text-ink-muted">
              <li>Carry-on: {flight.baggagePolicy.carryOnAllowanceKg} kg</li>
              <li>Checked baggage: {flight.baggagePolicy.checkedBaggageAllowanceKg} kg</li>
              <li>
                Extra bag:{" "}
                {new Intl.NumberFormat(undefined, {
                  style: "currency",
                  currency: flight.baggagePolicy.currency,
                }).format(flight.baggagePolicy.pricePerExtraBag)}
              </li>
            </ul>
          ) : (
            <p className="mt-3 text-sm text-ink-muted">No baggage policy provided.</p>
          )}
        </article>

        <article className="rounded-card bg-tint-sand p-5">
          <h2 className="font-semibold">Cancellation policy</h2>
          {flight.cancellationPolicy ? (
            <>
              <p className="mt-3 text-sm text-ink-muted">
                {flight.cancellationPolicy.description}
              </p>
              {flight.cancellationPolicy.tiers.length > 0 && (
                <ul className="mt-3 space-y-1 text-sm text-ink-muted">
                  {flight.cancellationPolicy.tiers.map((tier) => (
                    <li key={tier.daysBeforeDeparture}>
                      {tier.daysBeforeDeparture} days before departure:{" "}
                      {tier.refundPercentage}% refund
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <p className="mt-3 text-sm text-ink-muted">
              No cancellation policy provided.
            </p>
          )}
        </article>
      </section>

      {!flight.bookable && (
        <p className="rounded-card bg-warning-tint p-5 text-warning-ink">
          This flight is not currently available to book.
        </p>
      )}
    </main>
  );
}

export default async function FlightDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  try {
    const flight = await publicGet<FlightDetails>(`/flights/${id}`, {
      revalidate: 60,
    });

    return <FlightDetailsCard flight={flight} />;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }

    return (
      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <ErrorState error={error} title="Flight details are unavailable" />
      </main>
    );
  }
}