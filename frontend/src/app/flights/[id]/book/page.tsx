import Link from "next/link";
import { notFound } from "next/navigation";

import { ErrorState } from "@/components/shared/states";
import { FlightBookingForm } from "@/features/flights/components/flight-booking-form";
import { ApiError } from "@/lib/api/errors";
import { publicGet } from "@/lib/api/server";

type FlightDetails = {
  id: string;
  flightNumber: string;
  bookable: boolean;
  airline: { name: string; code: string } | null;
  departure: {
    airport: { iata_code: string; city: string };
    local: string;
    timeZone: string;
    utcOffset: string;
  };
  arrival: {
    airport: { iata_code: string; city: string };
    local: string;
    timeZone: string;
    utcOffset: string;
  };
  durationMinutes: number;
  cabins: {
    id: string;
    cabinClass: string;
    maxExtraBagWeightKg: number;
    price: number;
    currency: string;
    seatsRemaining: number;
  }[];
  baggagePolicy: {
  pricePerExtraBag: number;
  maxExtraBagsPerPassenger: number;
  currency: string;
} | null;
};

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    cabinId?: string | string[];
    returnFlightId?: string | string[];
    returnCabinId?: string | string[];
  }>;
};

function first(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

function FlightSummary({ flight }: { flight: FlightDetails }) {
  return (
    <div className="rounded-card bg-surface p-5">
      <h2 className="font-semibold">
        {flight.airline?.name ?? "Airline"} · {flight.flightNumber}
      </h2>
      <p className="mt-2 text-ink-muted">
        {flight.departure.airport.city} ({flight.departure.airport.iata_code})
        {" → "}
        {flight.arrival.airport.city} ({flight.arrival.airport.iata_code})
      </p>
      <p className="mt-1 text-sm text-ink-muted">
        Departure: {flight.departure.local.replace("T", " ")} ·{" "}
        {flight.departure.timeZone} (UTC{flight.departure.utcOffset})
      </p>
    </div>
  );
}

export default async function FlightBookPage({
  params,
  searchParams,
}: PageProps) {
  const { id } = await params;
  const search = await searchParams;
  const cabinId = first(search.cabinId);
  const returnFlightId = first(search.returnFlightId);
  const returnCabinId = first(search.returnCabinId);

  let flight: FlightDetails;
  let returnFlight: FlightDetails | null = null;

  try {
    flight = await publicGet<FlightDetails>(`/flights/${id}`, {
      revalidate: 60,
    });

    if (returnFlightId) {
      returnFlight = await publicGet<FlightDetails>(
        `/flights/${returnFlightId}`,
        { revalidate: 60 },
      );
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();

    return (
      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <ErrorState error={error} title="Flight booking is unavailable" />
      </main>
    );
  }

  const selectedCabin = flight.cabins.find((cabin) => cabin.id === cabinId);
  const selectedReturnCabin = returnFlight?.cabins.find(
    (cabin) => cabin.id === returnCabinId,
  );

  const hasReturnSelection = Boolean(returnFlightId || returnCabinId);
  const invalidReturnSelection =
    hasReturnSelection &&
    (!returnFlightId || !returnCabinId || !returnFlight || !selectedReturnCabin);

  return (
    <main className="mx-auto w-full max-w-5xl space-y-8 px-4 py-8">
      <Link
        href="/flights"
        className="text-sm font-medium text-action underline-offset-4 hover:underline"
      >
        ← Back to flight search
      </Link>

      <header>
        <h1 className="text-3xl font-semibold text-ink">Book your flight</h1>
      </header>

      <FlightSummary flight={flight} />

      {returnFlight && <FlightSummary flight={returnFlight} />}

      {!flight.bookable || (returnFlight && !returnFlight.bookable) ? (
        <p className="rounded-card bg-warning-tint p-5 text-warning-ink">
          One of the selected flights is no longer available to book. Return to
          search and choose another flight.
        </p>
      ) : invalidReturnSelection ? (
        <p role="alert" className="rounded-card bg-warning-tint p-5 text-warning-ink">
          The return-flight selection is incomplete or no longer available.
          Return to search and choose the flights again.
        </p>
      ) : !selectedCabin ? (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Choose an outbound cabin</h2>

          {flight.cabins.map((cabin) => {
            const returnParams =
              returnFlightId && returnCabinId
                ? `&returnFlightId=${encodeURIComponent(returnFlightId)}&returnCabinId=${encodeURIComponent(returnCabinId)}`
                : "";

            return (
              <Link
                key={cabin.id}
                href={`/flights/${id}/book?cabinId=${encodeURIComponent(cabin.id)}${returnParams}`}
                className="block rounded-card bg-surface p-5 hover:bg-tint-sage"
              >
                <span className="font-semibold">{cabin.cabinClass}</span>
                <span className="mt-1 block text-sm text-ink-muted">
                  {cabin.seatsRemaining} seats remaining
                </span>
                <span className="mt-2 block font-semibold">
                  {new Intl.NumberFormat(undefined, {
                    style: "currency",
                    currency: cabin.currency,
                  }).format(cabin.price)}{" "}
                  per passenger
                </span>
              </Link>
            );
          })}
        </section>
      ) : returnFlight && !selectedReturnCabin ? (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Choose a return cabin</h2>

          {returnFlight.cabins.map((cabin) => (
            <Link
              key={cabin.id}
              href={`/flights/${id}/book?cabinId=${encodeURIComponent(selectedCabin.id)}&returnFlightId=${encodeURIComponent(returnFlight.id)}&returnCabinId=${encodeURIComponent(cabin.id)}`}
              className="block rounded-card bg-surface p-5 hover:bg-tint-sage"
            >
              <span className="font-semibold">{cabin.cabinClass}</span>
              <span className="mt-1 block text-sm text-ink-muted">
                {cabin.seatsRemaining} seats remaining
              </span>
              <span className="mt-2 block font-semibold">
                {new Intl.NumberFormat(undefined, {
                  style: "currency",
                  currency: cabin.currency,
                }).format(cabin.price)}{" "}
                per passenger
              </span>
            </Link>
          ))}
        </section>
      ) : (
        <section className="space-y-6">
          {selectedCabin && (
            <p className="rounded-card bg-tint-sand p-5">
              Outbound cabin: <strong>{selectedCabin.cabinClass}</strong>
            </p>
          )}
          {selectedReturnCabin && (
            <p className="rounded-card bg-tint-sand p-5">
              Return cabin: <strong>{selectedReturnCabin.cabinClass}</strong>
            </p>
          )}

        <FlightBookingForm
  flightId={flight.id}
  cabinId={selectedCabin.id}
  returnFlightId={returnFlight?.id}
  returnCabinId={selectedReturnCabin?.id}
  outboundBaggagePolicy={
  flight.baggagePolicy
    ? {
        ...flight.baggagePolicy,
        maxWeightPerBagKg: selectedCabin.maxExtraBagWeightKg,
      }
    : null
}
returnBaggagePolicy={
  returnFlight?.baggagePolicy && selectedReturnCabin
    ? {
        ...returnFlight.baggagePolicy,
        maxWeightPerBagKg: selectedReturnCabin.maxExtraBagWeightKg,
      }
    : null
}
/>
        </section>
      )}
    </main>
  );
}