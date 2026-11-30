import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/features/auth/server";
import { serverApi } from "@/lib/api/server";
import { toPage, type Page } from "@/lib/api/shared";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import type { BookingGroup, HotelBooking } from "@/features/hotels/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "My hotel reservations" };
const groups: BookingGroup[] = ["upcoming", "past", "cancelled"];
type Params = Record<string, string | string[] | undefined>;

export default async function HotelReservations({ searchParams }: { searchParams: Promise<Params> }) {
  const raw = await searchParams;
  const group = groups.find((value) => value === raw.group) ?? "upcoming";
  const requestedPage = Number(typeof raw.page === "string" ? raw.page : 1);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const href = (g: BookingGroup, p = 1) => `/bookings/hotels?${new URLSearchParams({ group: g, page: String(p) })}`;
  await requireRole(href(group, page), ["user"]);
  let result: Page<HotelBooking> | undefined;
  let failure: unknown;
  try {
    result = toPage(await serverApi.get<{ items: HotelBooking[]; pagination: { page: number; limit: number; totalItems: number; totalPages: number } }>("/hotel-bookings", { query: { group, page, limit: 10 } }));
  } catch (error) { failure = error; }
  // The list endpoint returns hotel IDs; the owned booking detail endpoint populates the hotel.
  const items = await Promise.all((result?.items ?? []).map(async (booking) => {
    if (typeof booking.hotelId !== "string") return booking;
    try { return await serverApi.get<HotelBooking>(`/hotel-bookings/${encodeURIComponent(booking._id)}`); }
    catch { return booking; }
  }));
  return (
    <main className="mx-auto w-full max-w-content space-y-6 px-4 py-8 sm:px-6">
      <h1 className="text-headline font-bold">My hotel reservations</h1>
      <nav aria-label="Reservation groups" className="flex flex-wrap gap-2">
        {groups.map((g) => <Link key={g} href={href(g)} aria-current={g === group ? "page" : undefined} className={buttonVariants({ variant: g === group ? "default" : "outline" })}>{g.charAt(0).toUpperCase() + g.slice(1)}</Link>)}
      </nav>
      {!result ? <><ErrorState error={failure} /><Link href={href(group, page)} className={buttonVariants({ variant: "outline" })}>Try again</Link></> : !items.length ? <EmptyState title="No reservations in this group" description="Your hotel reservations will appear here." action={<Link href="/hotels" className={buttonVariants()}>Search hotels</Link>} /> : (
        <>
          <p>{result.total} reservations</p>
          <div className="grid gap-4">
            {items.map((booking) => {
              const guests = booking.rooms.reduce((total, room) => total + room.adults + room.childrenAges.length, 0);
              return <article key={booking._id} className="space-y-3 rounded-card bg-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-title font-semibold">{typeof booking.hotelId === "object" && booking.hotelId ? booking.hotelId.name : "Hotel details unavailable"}</h2><StatusBadge status={booking.status} /></div>
                <p className="break-all text-ink-muted">Reference: {booking.reference ?? booking._id}</p>
                <p>{booking.checkInDate.slice(0, 10)} to {booking.checkOutDate.slice(0, 10)}</p>
                <p>{booking.rooms.length} rooms · {guests} guests</p>
                <p>{booking.rooms.map((room) => room.roomName).join(", ")}</p>
                <div className="flex flex-wrap items-center justify-between gap-3"><strong className="tabular">{formatMoney(booking.totalPrice, booking.currency)}</strong><Link href={`/bookings/hotels/${encodeURIComponent(booking._id)}`} className={buttonVariants({ variant: "outline" })}>View reservation</Link></div>
              </article>;
            })}
          </div>
          {result.pages > 1 && <nav aria-label="Reservation pages" className="flex flex-wrap items-center justify-center gap-3">{page > 1 && <Link href={href(group, page - 1)} className={buttonVariants({ variant: "outline" })}>Previous</Link>}<span>Page {page} of {result.pages}</span>{page < result.pages && <Link href={href(group, page + 1)} className={buttonVariants({ variant: "outline" })}>Next</Link>}</nav>}
        </>
      )}
    </main>
  );
}
