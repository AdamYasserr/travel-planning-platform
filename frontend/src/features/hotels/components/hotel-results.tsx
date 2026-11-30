import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/states";
import { formatMoney } from "@/lib/money";
import type { HotelSearchItem } from "../types";

export function HotelResults({ items, stay }: { items: HotelSearchItem[]; stay: { checkIn: string; checkOut: string; guests: number; rooms: number } }) {
  if (!items.length) return <EmptyState title="No hotels match your search" description="Try different dates, a different destination or fewer filters." />;
  return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map(hotel => {
    const params = new URLSearchParams({ checkIn: stay.checkIn, checkOut: stay.checkOut, guests: String(stay.guests), rooms: String(stay.rooms) });
    return <article key={hotel.id} className="flex flex-col gap-3 rounded-card bg-card p-5">
      {hotel.photo && <div role="img" aria-label={`Photo of ${hotel.name}`} className="aspect-video rounded-field bg-tint-sage bg-cover bg-center" style={{ backgroundImage: `url(${JSON.stringify(hotel.photo)})` }} />}
      <h2 className="text-title font-semibold">{hotel.name}</h2>
      <p className="text-ink-muted">{hotel.city.name}, {hotel.country.name} · {hotel.starClass}-star hotel</p>
      <p>{hotel.averageRating === null ? "Not yet rated" : `${hotel.averageRating.toFixed(1)}/5 (${hotel.ratingCount} ratings)`}</p>
      <p>{hotel.freeRooms} available rooms · {hotel.nights} nights</p>
      <p className="tabular font-semibold">From {formatMoney(hotel.cheapestPricePerNight, hotel.currency)} / night</p>
      <Link className={buttonVariants({ className: "mt-auto" })} href={`/hotels/${hotel.id}?${params}`}>View rooms</Link>
    </article>;
  })}</div>;
}
