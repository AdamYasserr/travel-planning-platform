import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/features/auth/server";
import { serverApi } from "@/lib/api/server";
import { ErrorState } from "@/components/shared/states";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import type { HotelBooking } from "@/features/hotels/types";
import { ReservationActions } from "@/features/hotels/components/reservation-actions";

import { HotelReviewForm } from "@/features/hotels/components/hotel-review-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Hotel reservation" };
type Params = Record<string, string | string[] | undefined>;
export default async function HotelReservation({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Params> }) {
  const { id } = await params;
  const query = await searchParams;
  const refundId = typeof query.refundId === "string" ? query.refundId : undefined;
  const current = `/bookings/hotels/${encodeURIComponent(id)}`;
  const user = await requireRole(current, ["user"]);
  let booking: HotelBooking | undefined;
  let failure: unknown;
  try { booking = await serverApi.get<HotelBooking>(`/hotel-bookings/${encodeURIComponent(id)}`); }
  catch (error) { failure = error; }
  if (!booking) return <main className="mx-auto max-w-content space-y-4 p-6"><ErrorState error={failure} /><Link href={current} className={buttonVariants({ variant: "outline" })}>Try again</Link><Link href="/bookings/hotels" className="underline">Back to reservations</Link></main>;
  const hotel = typeof booking.hotelId === "object" ? booking.hotelId : null;
  const totalGuests = booking.rooms.reduce((total, room) => total + room.adults + room.childrenAges.length, 0);
  return <main className="mx-auto max-w-content space-y-6 px-4 py-8 sm:px-6">
    <Link href="/bookings/hotels" className="underline">Back to reservations</Link>
    <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-headline font-bold">{hotel?.name ?? "Hotel reservation"}</h1><StatusBadge status={booking.status} /></div>
    <section className="space-y-3 rounded-card bg-card p-5">
      <h2 className="text-title font-semibold">Reservation details</h2>
      <p className="break-all">Reference: {booking.reference ?? booking._id}</p>
      {hotel?.address && <p>{hotel.address}</p>}
      <p>Check-in: {booking.checkInDate.slice(0, 10)} · {booking.checkInTime}</p>
      <p>Check-out: {booking.checkOutDate.slice(0, 10)} · {booking.checkOutTime}</p>
      <p>{booking.rooms.length} rooms · {totalGuests} guests</p>
      <ul className="space-y-3">{booking.rooms.map((room) => <li key={room.roomId} className="rounded-card bg-tint-sage p-4"><strong>{room.roomName}</strong><p>{room.adults} adults · {room.childrenAges.length} children</p>{room.childrenAges.length > 0 && <p>Child ages: {room.childrenAges.join(", ")}</p>}<p>{formatMoney(room.pricePerNight, room.currency)} / night</p></li>)}</ul>
      <p className="text-title font-semibold tabular">Total: {formatMoney(booking.totalPrice, booking.currency)}</p>
    </section>
    <ReservationActions booking={booking} refundId={refundId} />
    {booking.status === "Completed" && <HotelReviewForm bookingId={booking._id} hotelId={typeof booking.hotelId === "string" ? booking.hotelId : booking.hotelId._id} userId={user.id} />}
  </main>;
}

