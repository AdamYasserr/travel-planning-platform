"use client";

import { useState, useRef, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { errorMessage, isApiError } from "@/lib/api/errors";
import { formatMoney } from "@/lib/money";
import { hotelsApi } from "../api";
import type { AvailableRoom, BookingRoomInput } from "../types";

export function HotelBookingForm({ hotelId, rooms, guests, checkIn, checkOut, back }: { hotelId: string; rooms: AvailableRoom[]; guests: number; checkIn: string; checkOut: string; back: string }) {
  const router = useRouter();
  const [assignments, setAssignments] = useState<BookingRoomInput[]>(() => rooms.map(room => ({ roomId: room.id, adults: 1, childrenAges: [] })));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState(false);
  const inFlight = useRef(false);
  const count = assignments.reduce((sum, room) => sum + room.adults + room.childrenAges.length, 0);
  const totals = new Map<string, number>();
  rooms.forEach(room => totals.set(room.currency, (totals.get(room.currency) ?? 0) + room.totalPrice));
  const roomErrors = assignments.map((room, i) => !Number.isInteger(room.adults) || room.adults < 0 ? "Enter a valid adult count." : room.adults + room.childrenAges.length < 1 ? "Each room needs at least one guest." : room.adults + room.childrenAges.length > rooms[i].maxOccupancy ? "Room capacity exceeded." : room.childrenAges.some(age => !Number.isInteger(age) || age < 0 || age > 17) ? "Enter a valid age (0–17) for each child." : "");
  const validation = roomErrors.some(Boolean) ? "Check the room assignments." : !assignments.some(room => room.adults > 0) ? "Include at least one adult in the reservation." : count !== guests ? `Assign exactly ${guests} guests.` : totals.size !== 1 ? "Selected rooms must use the same currency." : "";
  function update(index: number, patch: Partial<BookingRoomInput>) { setAssignments(old => old.map((room, i) => i === index ? { ...room, ...patch } : room)); }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (validation || inFlight.current || conflict) return;
    inFlight.current = true; setPending(true); setError("");
    try {
      const booking = await hotelsApi.createBooking({ hotelId, checkInDate: checkIn, checkOutDate: checkOut, rooms: assignments });
      router.push(`/checkout/hotel/${encodeURIComponent(booking._id)}`);
    } catch (err) {
      setError(isApiError(err) && err.fieldErrors.length ? `${errorMessage(err)} ${err.fieldErrors.map(field => `${field.field}: ${field.messages.join(", ")}`).join("; ")}` : errorMessage(err));
      setConflict(isApiError(err) && err.status === 409);
      inFlight.current = false; setPending(false);
    }
  }
  return <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[2fr_1fr]">
    <div className="space-y-4"><p>Assign adults and children to each selected room. Children must be aged 0–17.</p>{rooms.map((room, i) => <fieldset key={room.id} disabled={pending || conflict} className="space-y-3 rounded-card bg-card p-5"><legend className="font-semibold">Room {i + 1}: {room.name}</legend><p>{room.type} · Sleeps {room.maxOccupancy} · {formatMoney(room.pricePerNight, room.currency)} / night</p><div className="grid gap-3 sm:grid-cols-2"><label className="space-y-2">Adults<Input type="number" min={0} max={room.maxOccupancy} step={1} required value={Number.isFinite(assignments[i].adults) ? assignments[i].adults : ""} onChange={e => update(i, { adults: e.currentTarget.valueAsNumber })} /></label><label className="space-y-2">Children<Input type="number" min={0} max={room.maxOccupancy} step={1} required value={assignments[i].childrenAges.length} onChange={e => { const n = e.currentTarget.valueAsNumber; if (Number.isInteger(n) && n >= 0 && n <= room.maxOccupancy) update(i, { childrenAges: Array.from({ length: n }, (_, j) => assignments[i].childrenAges[j] ?? -1) }); }} /></label></div>{assignments[i].childrenAges.map((age, j) => <label key={j} className="block space-y-2">Child {j + 1} age<Input type="number" min={0} max={17} step={1} required value={age >= 0 ? age : ""} onChange={e => { const value = e.currentTarget.valueAsNumber; update(i, { childrenAges: assignments[i].childrenAges.map((a, k) => k === j ? (Number.isFinite(value) ? value : -1) : a) }); }} /></label>)}{roomErrors[i] && <p role="alert" className="text-warning-ink">{roomErrors[i]}</p>}</fieldset>)}</div>
    <aside className="h-fit space-y-4 rounded-card bg-tint-sage p-5"><h2 className="text-title font-semibold">Reservation summary</h2><p>{checkIn} – {checkOut}</p><p>{rooms.length} rooms · {rooms[0].nights} nights</p><p aria-live="polite">Guests assigned: {count} / {guests}</p>{rooms.map(room => <div key={room.id} className="flex justify-between gap-3"><span>{room.name}</span><span className="tabular">{formatMoney(room.totalPrice, room.currency)}</span></div>)}<p className="font-bold tabular">Stay total: {Array.from(totals, ([currency, total]) => formatMoney(total, currency)).join(" + ")}</p><p className="text-ink-muted">Final pricing and availability are verified by the server. Payment and policy acceptance follow at checkout.</p>{validation && <p className="text-warning-ink" role="status">{validation}</p>}{error && <p role="alert" className="text-warning-ink">{error}</p>}{conflict ? <Link href={back} className="underline">Return to room selection</Link> : <Button type="submit" className="w-full" disabled={!!validation || pending}>{pending ? "Creating reservation…" : "Continue to checkout"}</Button>}</aside>
  </form>;
}
