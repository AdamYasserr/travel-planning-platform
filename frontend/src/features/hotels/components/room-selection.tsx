"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/states";
import { formatMoney } from "@/lib/money";
import type { AvailableRoom } from "../types";
import { useRouter } from "next/navigation";
import { useRole } from "@/features/auth/auth-provider";

export function RoomSelection({ hotelId, rooms, checkIn, checkOut, guests }: { hotelId: string; rooms: AvailableRoom[]; checkIn: string; checkOut: string; guests: number }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const router = useRouter();
  const role = useRole();
  const chosen = rooms.filter(room => selected.includes(room.id));
  const capacity = chosen.reduce((sum, room) => sum + room.maxOccupancy, 0);
  const totals = new Map<string, number>();
  chosen.forEach(room => totals.set(room.currency, (totals.get(room.currency) ?? 0) + room.totalPrice));
  function proceed() {
    const params = new URLSearchParams({ checkIn, checkOut, guests: String(guests), roomIds: selected.join(",") });
    const path = `/hotels/${hotelId}/book?${params}`;
    router.push(role === "guest" ? `/login?next=${encodeURIComponent(path)}` : role === "user" ? path : "/403");
  }
  if (!rooms.length) return <EmptyState title="No available rooms" description="Choose different dates to find a room." />;
  return <div className="flex flex-col gap-4">
    <div className="grid gap-4 sm:grid-cols-2">{rooms.slice((page - 1) * 10, page * 10).map(room => {
      const active = selected.includes(room.id);
      return <article key={room.id} className="flex flex-col gap-3 rounded-card bg-card p-5">
        <h3 className="text-title font-semibold">{room.name}</h3><p>{room.type} · {room.beds} beds · Sleeps {room.maxOccupancy}</p>
        <p>{formatMoney(room.pricePerNight, room.currency)} / night</p><p className="font-semibold tabular">{formatMoney(room.totalPrice, room.currency)} for {room.nights} nights</p>
        <Button variant={active ? "default" : "outline"} aria-pressed={active} onClick={() => setSelected(old => active ? old.filter(id => id !== room.id) : [...old, room.id])}>{active ? "Selected — remove room" : "Select room"}</Button>
      </article>;
    })}</div>
    {rooms.length > 10 && <nav className="flex items-center justify-center gap-3" aria-label="Room pages"><Button variant="outline" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</Button><span>Page {page} of {Math.ceil(rooms.length / 10)}</span><Button variant="outline" disabled={page * 10 >= rooms.length} onClick={() => setPage(p => p + 1)}>Next</Button></nav>}
    <div className="flex flex-col gap-3 rounded-card bg-tint-sage p-5" aria-live="polite"><p>{chosen.length} rooms selected · Capacity {capacity} / {guests} guests</p><p className="font-semibold">Stay total: {chosen.length ? Array.from(totals, ([currency, total]) => formatMoney(total, currency)).join(" + ") : "Select rooms"}</p>{chosen.length > 0 && capacity < guests && <p>Choose more rooms to accommodate all guests.</p>}<Button disabled={!chosen.length || capacity < guests} onClick={proceed}>Continue to booking</Button></div>
  </div>;
}
