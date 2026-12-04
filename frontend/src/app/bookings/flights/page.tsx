import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState, ErrorState } from "@/components/shared/states";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { requireUser } from "@/features/auth/server";
import {
  listMyFlightBookings,
  type BookingGroup,
  type FlightBookingListItem,
} from "@/features/flights/booking-queries";
import { publicGet } from "@/lib/api/server";

export const metadata: Metadata = {
  title: "Your flight bookings",
  robots: { index: false },
};

type SearchParams = Promise<{
  group?: string | string[];
  page?: string | string[];
}>;

type FlightBrief = {
  flightNumber: string;
  airline: { name: string } | null;
  departure: {
    airport: { iata_code: string };
    local: string;
    timeZone: string;
    utcOffset: string;
  };
  arrival: {
    airport: { iata_code: string };
    local: string;
    timeZone: string;
    utcOffset: string;
  };
};

type BookingWithFlights = {
  booking: FlightBookingListItem;
  outbound: FlightBrief | null;
  returning: FlightBrief | null;
};

const groups: BookingGroup[] = ["upcoming", "past", "cancelled"];

function first(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

async function getFlightBrief(id: string): Promise<FlightBrief | null> {
  try {
    return await publicGet<FlightBrief>(`/flights/${id}`, { revalidate: 60 });
  } catch {
    return null;
  }
}

async function enrichBooking(
  booking: FlightBookingListItem,
): Promise<BookingWithFlights> {
  const [outbound, returning] = await Promise.all([
    getFlightBrief(booking.flightId),
    booking.returnSegment
      ? getFlightBrief(booking.returnSegment.flightId)
      : Promise.resolve(null),
  ]);

  return { booking, outbound, returning };
}

function flightLine(flight: FlightBrief | null) {
  if (!flight) return "Flight details unavailable";

  return `${flight.airline?.name ?? "Airline"} ${flight.flightNumber} · ${flight.departure.airport.iata_code} → ${flight.arrival.airport.iata_code}`;
}

function localDeparture(flight: FlightBrief | null) {
  if (!flight) return "Departure details unavailable";

  return `${flight.departure.local.replace("T", " ").slice(0, 16)} · ${flight.departure.timeZone} (UTC${flight.departure.utcOffset})`;
}

function BookingCard({ item }: { item: BookingWithFlights }) {
  const { booking, outbound, returning } = item;

  return (
    <article className="space-y-4 rounded-card bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">{flightLine(outbound)}</h2>
          <p className="mt-1 text-sm text-ink-muted">
            {localDeparture(outbound)}
          </p>
          {returning && (
            <>
              <p className="mt-3 font-medium">{flightLine(returning)}</p>
              <p className="mt-1 text-sm text-ink-muted">
                {localDeparture(returning)}
              </p>
            </>
          )}
        </div>

        <span className="rounded-pill bg-tint-sage px-3 py-1 text-sm font-medium">
          {booking.status}
        </span>
      </div>

      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-ink-muted">Booking reference</dt>
          <dd className="font-medium">{booking.reference}</dd>
        </div>
        <div>
          <dt className="text-ink-muted">Cabin</dt>
          <dd className="font-medium">
            {booking.cabinClass}
            {booking.returnSegment
              ? ` / ${booking.returnSegment.cabinClass}`
              : ""}
          </dd>
        </div>
        <div>
          <dt className="text-ink-muted">Passengers</dt>
          <dd className="font-medium">
            {booking.passengers.map((passenger) => passenger.fullName).join(", ")}
          </dd>
        </div>
        <div>
          <dt className="text-ink-muted">Total</dt>
          <dd className="font-medium">
            {new Intl.NumberFormat(undefined, {
              style: "currency",
              currency: booking.currency,
            }).format(booking.totalPrice)}
          </dd>
        </div>
      </dl>

      <Link
        href={`/bookings/flights/${booking._id}`}
        className="text-sm font-medium text-action underline-offset-4 hover:underline"
      >
        View booking details
      </Link>
    </article>
  );
}

export default async function FlightBookingsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const search = await searchParams;
  const requestedGroup = first(search.group);
  const group = groups.includes(requestedGroup as BookingGroup)
    ? (requestedGroup as BookingGroup)
    : "upcoming";

  const requestedPage = Number(first(search.page) ?? "1");
  const page =
    Number.isInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

  await requireUser(`/bookings/flights?group=${group}&page=${page}`);

  let data;
  try {
    data = await listMyFlightBookings(group, page);
  } catch (error) {
    return (
      <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8">
        <PageHeader title="Your flight bookings" />
        <ErrorState error={error} title="Could not load your bookings" />
      </main>
    );
  }

  const items = await Promise.all(data.items.map(enrichBooking));

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8">
      <PageHeader
        title="Your flight bookings"
        description="Review your upcoming and previous flights."
      />

      <nav aria-label="Booking groups" className="flex flex-wrap gap-2">
        {groups.map((item) => (
          <Link
            key={item}
            href={`/bookings/flights?group=${item}`}
            aria-current={group === item ? "page" : undefined}
            className={`rounded-pill px-4 py-2 capitalize ${
              group === item
                ? "bg-action font-semibold text-on-action"
                : "bg-surface text-ink hover:bg-tint-sage"
            }`}
          >
            {item}
          </Link>
        ))}
      </nav>

      {items.length === 0 ? (
        <EmptyState
          title={`No ${group} flight bookings`}
          description="When you book a flight, it will appear here."
          action={
            <Link
              href="/flights"
              className="inline-flex min-h-touch items-center justify-center rounded-pill bg-action px-5 font-semibold text-on-action"
            >
              Search flights
            </Link>
          }
        />
      ) : (
        <>
          <section aria-label={`${group} flight bookings`} className="space-y-4">
            {items.map((item) => (
              <BookingCard key={item.booking._id} item={item} />
            ))}
          </section>

          <Pagination
            page={data.pagination.page}
            pages={data.pagination.totalPages}
            hrefFor={(nextPage) =>
              `/bookings/flights?group=${group}&page=${nextPage}`
            }
          />
        </>
      )}
    </main>
  );
}