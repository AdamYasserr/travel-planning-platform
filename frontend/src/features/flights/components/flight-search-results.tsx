"use client";

import { useState } from "react";
import Link from "next/link";

import type {
  FlightSearchPage,
  FlightSearchResult,
  FlightSearchCabin,
} from "../types";

type Selection = {
  flight: FlightSearchResult;
  cabin: FlightSearchCabin;
};

function airportTime(flight: FlightSearchResult, leg: "departure" | "arrival") {
  const time = flight[leg];

  return `${time.local.replace("T", " ").slice(0, 16)} · ${time.timeZone} (UTC${time.utcOffset})`;
}

function FlightOption({
  flight,
  selectedCabinId,
  onChooseCabin,
}: {
  flight: FlightSearchResult;
  selectedCabinId?: string;
  onChooseCabin: (flight: FlightSearchResult, cabin: FlightSearchCabin) => void;
}) {
  return (
    <article className="space-y-4 rounded-card bg-surface p-5">
      <div>
        <h3 className="font-semibold">
          {flight.airline?.name ?? "Airline"} · {flight.flightNumber}
        </h3>
        <p className="mt-2 text-sm text-ink-muted">
          Depart · {flight.departure.airport.iata_code} · {airportTime(flight, "departure")}
        </p>
        <p className="text-sm text-ink-muted">
          Arrive · {flight.arrival.airport.iata_code} · {airportTime(flight, "arrival")}
        </p>
        <p className="mt-1 text-sm text-ink-muted">
          {flight.durationMinutes} minutes
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        {flight.cabins.map((cabin) => (
          <button
            key={cabin.id}
            type="button"
            aria-pressed={selectedCabinId === cabin.id}
            onClick={() => onChooseCabin(flight, cabin)}
            className={`rounded-field border px-4 py-3 text-left ${
              selectedCabinId === cabin.id
                ? "border-action bg-tint-sage"
                : "border-border bg-page"
            }`}
          >
            <span className="block font-medium">{cabin.cabinClass}</span>
            <span className="block text-sm text-ink-muted">
              {new Intl.NumberFormat(undefined, {
                style: "currency",
                currency: cabin.currency,
              }).format(cabin.estimatedTotal)}
              {" · "}
              {cabin.seatsRemaining} seats left
            </span>
          </button>
        ))}
      </div>

      <Link
        href={`/flights/${flight.id}`}
        className="text-sm font-medium text-action underline-offset-4 hover:underline"
      >
        View flight details
      </Link>
    </article>
  );
}

export function FlightSearchResults({
  outbound,
  returnFlights,
  roundTrip,
}: {
  outbound: FlightSearchPage;
  returnFlights: FlightSearchPage | null;
  roundTrip: boolean;
}) {
  const [outboundSelection, setOutboundSelection] = useState<Selection | null>(null);
  const [returnSelection, setReturnSelection] = useState<Selection | null>(null);

  const bookingHref =
    outboundSelection &&
    (roundTrip ? returnSelection : true)
      ? `/flights/${outboundSelection.flight.id}/book?cabinId=${encodeURIComponent(
          outboundSelection.cabin.id,
        )}${
          returnSelection
            ? `&returnFlightId=${encodeURIComponent(
                returnSelection.flight.id,
              )}&returnCabinId=${encodeURIComponent(returnSelection.cabin.id)}`
            : ""
        }`
      : null;

  if (outbound.items.length === 0) {
    return (
      <p className="rounded-card bg-tint-sand p-6 text-ink-muted">
        No outbound flights matched this search.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h3 className="text-lg font-semibold">
          {outbound.total} outbound flight{outbound.total === 1 ? "" : "s"}
        </h3>

        {outbound.items.map((flight) => (
          <FlightOption
            key={flight.id}
            flight={flight}
            selectedCabinId={
              outboundSelection?.flight.id === flight.id
                ? outboundSelection.cabin.id
                : undefined
            }
            onChooseCabin={(chosenFlight, cabin) => {
              setOutboundSelection({ flight: chosenFlight, cabin });
              setReturnSelection(null);
            }}
          />
        ))}
      </section>

      {roundTrip && outboundSelection && (
        <section className="space-y-4">
          <h3 className="text-lg font-semibold">Choose a return flight and cabin</h3>

          {!returnFlights || returnFlights.items.length === 0 ? (
            <p className="rounded-card bg-tint-sand p-6 text-ink-muted">
              No return flights matched this search.
            </p>
          ) : (
            <>
              <p className="text-sm text-ink-muted">
                {returnFlights.total} return flight
                {returnFlights.total === 1 ? "" : "s"}
              </p>

              {returnFlights.items.map((flight) => (
                <FlightOption
                  key={flight.id}
                  flight={flight}
                  selectedCabinId={
                    returnSelection?.flight.id === flight.id
                      ? returnSelection.cabin.id
                      : undefined
                  }
                  onChooseCabin={(chosenFlight, cabin) =>
                    setReturnSelection({ flight: chosenFlight, cabin })
                  }
                />
              ))}
            </>
          )}
        </section>
      )}

      {bookingHref && (
        <Link
          href={bookingHref}
          className="inline-flex min-h-touch items-center justify-center rounded-pill bg-action px-5 font-semibold text-on-action hover:opacity-90"
        >
          Continue to booking
        </Link>
      )}
    </div>
  );
}