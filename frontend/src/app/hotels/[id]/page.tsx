import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { serverApi } from "@/lib/api/server";
import { errorMessage, isApiError } from "@/lib/api/errors";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { buttonVariants } from "@/components/ui/button";
import { RoomSelection } from "@/features/hotels/components/room-selection";
import type { AvailableRooms, HotelDetails, Review } from "@/features/hotels/types";
import type { Page } from "@/lib/api/shared";

import { HotelReviewReport } from "@/features/hotels/components/hotel-review-report";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Hotel details", description: "Explore hotel amenities, guest reviews and available rooms." };
type Params = Record<string, string | string[] | undefined>;
export default async function HotelPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Params> }) {
  const { id } = await params;
  const raw = await searchParams;
  const get = (key: string) => typeof raw[key] === "string" ? raw[key] as string : "";
  const checkIn = get("checkIn"), checkOut = get("checkOut");
  const guestCount = Number(get("guests"));
  const guests = Number.isSafeInteger(guestCount) && guestCount > 0 ? guestCount : 1;
  const reviewPage = Math.max(1, Math.floor(Number(get("reviewPage")) || 1));
  const path = `/hotels/${encodeURIComponent(id)}`;
  const query = new URLSearchParams({ checkIn, checkOut, guests: String(guests), rooms: get("rooms") || "1" });
  const reviewLink = (page: number) => `${path}?${new URLSearchParams({ ...Object.fromEntries(query), reviewPage: String(page) })}#reviews`;
  let hotel: HotelDetails;
  try { hotel = await serverApi.get<HotelDetails>(path); }
  catch (error) {
    if (isApiError(error) && error.status === 404) notFound();
    return <div className="mx-auto max-w-content space-y-4 px-4 py-8"><Link href="/hotels">Back to hotels</Link><ErrorState title={errorMessage(error)} /><Link href={`${path}?${query}`} className={buttonVariants({ variant: "outline" })}>Try again</Link></div>;
  }
  const [roomResult, reviewResult] = await Promise.allSettled([
    checkIn && checkOut ? serverApi.get<AvailableRooms>(`${path}/rooms/available`, { query: { checkIn, checkOut } }) : Promise.resolve(null),
    serverApi.get<Page<Review>>(`${path}/reviews`, { query: { page: reviewPage, limit: 10 } }),
  ]);
  const available = roomResult.status === "fulfilled" ? roomResult.value : null;
  const reviews = reviewResult.status === "fulfilled" ? reviewResult.value : null;
  return <main className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 py-8 sm:px-6">
    <Link href="/hotels" className="text-action underline">Back to hotel search</Link>
    <header><h1 className="text-headline font-bold">{hotel.name}</h1><p className="text-ink-muted">{hotel.address} · {hotel.starClass}-star hotel</p><p>{hotel.averageRating === null ? "Not yet rated" : `${hotel.averageRating.toFixed(1)}/5`} · {hotel.ratingCount} ratings</p></header>
    {hotel.photos.length > 0 && <div className="grid gap-3 sm:grid-cols-2">{hotel.photos.map((photo, i) => <div key={`${photo}-${i}`} role="img" aria-label={`${hotel.name}, photo ${i + 1}`} className="aspect-video rounded-card bg-tint-sage bg-cover bg-center" style={{ backgroundImage: `url(${JSON.stringify(photo)})` }} />)}</div>}
    <section className="space-y-3 rounded-card bg-card p-5"><h2 className="text-title font-semibold">About this hotel</h2><p>{hotel.description || "No description provided."}</p><h3 className="font-semibold">Amenities</h3><div className="flex flex-wrap gap-2">{hotel.amenities.length ? hotel.amenities.map(amenity => <span key={amenity} className="rounded-pill bg-tint-sage px-3 py-2">{amenity}</span>) : <p>No amenities listed.</p>}</div><p>Check-in: {hotel.checkInTime} · Check-out: {hotel.checkOutTime} (hotel local time)</p><h3 className="font-semibold">Cancellation policy</h3>{hotel.cancellationTiers.length ? <ul className="space-y-1">{[...hotel.cancellationTiers].sort((a,b) => b.daysBeforeCheckIn - a.daysBeforeCheckIn).map(tier => <li key={tier.daysBeforeCheckIn}>{tier.daysBeforeCheckIn} or more days before check-in: {tier.refundPercentage}% refund</li>)}</ul> : <p>No refund tiers listed.</p>}</section>
    <section className="space-y-4"><h2 className="text-title font-semibold">Available rooms</h2><form action={path} className="grid gap-3 rounded-card bg-card p-5 sm:grid-cols-4"><label className="flex flex-col gap-2">Check-in<input className="rounded-field bg-surface p-3" type="date" name="checkIn" defaultValue={checkIn} required /></label><label className="flex flex-col gap-2">Check-out<input className="rounded-field bg-surface p-3" type="date" name="checkOut" defaultValue={checkOut} required /></label><label className="flex flex-col gap-2">Guests<input className="rounded-field bg-surface p-3" type="number" name="guests" min={1} defaultValue={guests} required /></label><button className={buttonVariants({className:"self-end"})}>Check availability</button></form>
      {roomResult.status === "rejected" ? <><ErrorState title={errorMessage(roomResult.reason)} /><Link href={`${path}?${query}`} className={buttonVariants({variant:"outline"})}>Try again</Link></> : available ? <RoomSelection key={`${checkIn}-${checkOut}-${guests}`} hotelId={id} rooms={available.items} checkIn={checkIn} checkOut={checkOut} guests={guests} /> : <EmptyState title="Choose your stay dates" description="Enter check-in and check-out dates to see available rooms." />}</section>
    <section id="reviews" className="space-y-4"><h2 className="text-title font-semibold">Guest reviews</h2>{reviewResult.status === "rejected" ? <ErrorState title={errorMessage(reviewResult.reason)} /> : reviews && reviews.items.length ? <>{reviews.items.map(review => <article key={review.id} className="space-y-2 rounded-card bg-card p-5"><p className="font-semibold">{review.author?.name ?? "Guest"} · {review.rating}/5</p><p className="text-ink-muted">{new Date(review.createdAt).toLocaleDateString("en", { timeZone: "UTC" })}</p>{review.comment && <p className="whitespace-pre-wrap">{review.comment}</p>}<HotelReviewReport reviewId={review.id} /></article>)}{reviews.pages > 1 && <nav className="flex items-center justify-center gap-3" aria-label="Review pages">{reviewPage > 1 && <Link href={reviewLink(reviewPage - 1)}>Previous</Link>}<span>Page {reviewPage} of {reviews.pages}</span>{reviewPage < reviews.pages && <Link href={reviewLink(reviewPage + 1)}>Next</Link>}</nav>}</> : <EmptyState title="No guest reviews yet" />}</section>
  </main>;
}
