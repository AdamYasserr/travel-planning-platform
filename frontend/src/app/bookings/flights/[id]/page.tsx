import Link from "next/link";
import { notFound } from "next/navigation";

import { ErrorState } from "@/components/shared/states";
import { requireUser } from "@/features/auth/server";
import { ApiError } from "@/lib/api/errors";
import { publicGet, serverApi } from "@/lib/api/server";
import { FlightBookingCancel } from "@/features/flights/components/flight-booking-cancel";

type IdReference = string | { _id?: string; id?: string };

type BookingDetails = {
  _id: string;
  reference: string;
  status: string;
  flightId: IdReference;
  tripType?: "one-way" | "round-trip";
  cabinClass: string;
  departureTime: string;
  returnSegment?: {
    flightId: IdReference;
    departureTime: string;
    cabinClass: string;
    baggagePolicy?: {
      carryOnAllowanceKg: number;
      checkedBaggageAllowanceKg: number;
      freeBagsCount: number;
      maxWeightPerBagKg: number;
    } | null;
  } | null;
  passengers: {
    fullName: string;
    dateOfBirth: string;
    type?: "adult" | "child" | "infant";
    extraBags?: { outbound: number; return: number };
  }[];
  totalPrice: number;
  currency: string;
  holdExpiresAt?: string | null;
  pricing?: {
    segments: {
      direction: string;
      fare: number;
      infantFare: number;
      extraBags: number;
      extraBagsFee: number;
      subtotal: number;
    }[];
    total: number;
  };
  baggagePolicy?: {
    carryOnAllowanceKg: number;
    checkedBaggageAllowanceKg: number;
    freeBagsCount: number;
    maxWeightPerBagKg: number;
  } | null;

  cancellationTiers?: {
  daysBeforeDeparture: number;
  refundPercentage: number;
}[];
};

type FlightDetails = {
  flightNumber: string;
  airline: { name: string } | null;
  departure: {
    airport: { iata_code: string; city: string; name: string };
    local: string;
    timeZone: string;
    utcOffset: string;
  };
  arrival: {
    airport: { iata_code: string; city: string; name: string };
    local: string;
    timeZone: string;
    utcOffset: string;
  };
  durationMinutes: number;
};

function idFromReference(value: IdReference): string {
  return typeof value === "string" ? value : value._id ?? value.id ?? "";
}

async function getFlight(id: string): Promise<FlightDetails | null> {
  if (!id) return null;

  try {
    return await publicGet<FlightDetails>(`/flights/${id}`, {
      revalidate: 60,
    });
  } catch {
    return null;
  }
}

function FlightLeg({
  label,
  flight,
  cabinClass,
}: {
  label: string;
  flight: FlightDetails | null;
  cabinClass: string;
}) {
  if (!flight) {
    return (
      <section className="rounded-card bg-surface p-5">
        <h2 className="font-semibold">{label}</h2>
        <p className="mt-2 text-ink-muted">Flight details are unavailable.</p>
        <p className="mt-1 text-sm text-ink-muted">Cabin: {cabinClass}</p>
      </section>
    );
  }

  return (
    <section className="space-y-3 rounded-card bg-surface p-5">
      <h2 className="font-semibold">{label}</h2>
      <p>
        {flight.airline?.name ?? "Airline"} · {flight.flightNumber}
      </p>
      <p className="text-ink-muted">
        {flight.departure.airport.city} ({flight.departure.airport.iata_code})
        {" → "}
        {flight.arrival.airport.city} ({flight.arrival.airport.iata_code})
      </p>
      <p className="text-sm text-ink-muted">
        Depart: {flight.departure.local.replace("T", " ").slice(0, 16)} ·{" "}
        {flight.departure.timeZone} (UTC{flight.departure.utcOffset})
      </p>
      <p className="text-sm text-ink-muted">
        Arrive: {flight.arrival.local.replace("T", " ").slice(0, 16)} ·{" "}
        {flight.arrival.timeZone} (UTC{flight.arrival.utcOffset})
      </p>
      <p className="text-sm text-ink-muted">
        {flight.durationMinutes} minutes · Cabin: {cabinClass}
      </p>
    </section>
  );
}

export default async function FlightBookingDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireUser(`/bookings/flights/${id}`);

  let booking: BookingDetails;

  try {
    booking = await serverApi.get<BookingDetails>(`/flight-bookings/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();

    return (
      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <ErrorState error={error} title="Could not load this booking" />
      </main>
    );
  }

  const outboundId = idFromReference(booking.flightId);
  const returnId = booking.returnSegment
    ? idFromReference(booking.returnSegment.flightId)
    : "";

  const [outbound, returning] = await Promise.all([
    getFlight(outboundId),
    getFlight(returnId),
  ]);

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8">
      <Link
        href="/bookings/flights"
        className="text-sm font-medium text-action underline-offset-4 hover:underline"
      >
        ← Back to your flight bookings
      </Link>

      <header className="space-y-2">
        <h1 className="text-3xl font-semibold">Booking details</h1>
        <p className="text-ink-muted">Reference: {booking.reference}</p>
        <p>
          Status: <strong>{booking.status}</strong>
        </p>
        {booking.holdExpiresAt && booking.status === "Pending Payment" && (
          <p className="text-sm text-ink-muted">
            Payment hold expires:{" "}
            {new Date(booking.holdExpiresAt).toLocaleString()}
          </p>
        )}
      </header>

      <div className="space-y-4">
        <FlightLeg
          label="Outbound flight"
          flight={outbound}
          cabinClass={booking.cabinClass}
        />

        {booking.returnSegment && (
          <FlightLeg
            label="Return flight"
            flight={returning}
            cabinClass={booking.returnSegment.cabinClass}
          />
        )}
      </div>

      <section className="space-y-3 rounded-card bg-surface p-5">
        <h2 className="font-semibold">Passengers and baggage</h2>
        {booking.passengers.map((passenger, index) => (
          <div key={`${passenger.fullName}-${index}`} className="text-sm">
            <p className="font-medium">
              {passenger.fullName}
              {passenger.type ? ` · ${passenger.type}` : ""}
            </p>
            <p className="text-ink-muted">
              Date of birth: {passenger.dateOfBirth.slice(0, 10)}
            </p>
            <p className="text-ink-muted">
              Extra bags: {passenger.extraBags?.outbound ?? 0} outbound
              {booking.returnSegment
                ? ` · ${passenger.extraBags?.return ?? 0} return`
                : ""}
            </p>
          </div>
        ))}
      </section>

      <section className="space-y-3 rounded-card bg-tint-sand p-5">
        <h2 className="font-semibold">Price breakdown</h2>

        {booking.pricing?.segments.map((segment) => (
          <div key={segment.direction} className="flex justify-between gap-4 text-sm">
            <span className="capitalize">
              {segment.direction}: fare {segment.fare}, baggage{" "}
              {segment.extraBagsFee}
            </span>
            <span>
              {new Intl.NumberFormat(undefined, {
                style: "currency",
                currency: booking.currency,
              }).format(segment.subtotal)}
            </span>
          </div>
        ))}

        <p className="flex justify-between border-t border-border pt-3 font-semibold">
          <span>Total</span>
          <span>
            {new Intl.NumberFormat(undefined, {
              style: "currency",
              currency: booking.currency,
            }).format(booking.pricing?.total ?? booking.totalPrice)}
          </span>
        </p>
      </section>
      <FlightBookingCancel
  bookingId={booking._id}
  status={booking.status}
  departureTime={booking.departureTime}
  totalPrice={booking.totalPrice}
  currency={booking.currency}
  cancellationTiers={booking.cancellationTiers ?? []}
/>
    </main>
  );
}