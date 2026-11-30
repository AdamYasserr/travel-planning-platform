"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/shared/form-field";
import { CitySelect, CountrySelect } from "@/components/shared/reference-selects";
import type { HotelSearchQuery } from "../types";

interface Props {
  defaultCity?: string | null;
  defaultCityLabel?: string | null;
  initial?: Partial<HotelSearchQuery>;
  showFilters?: boolean;
  fieldErrors?: Record<string, string>;
  itineraryContext?: { path: string; group: number; cityLabel: string };
}
export function HotelSearchForm({ defaultCity, defaultCityLabel, initial, showFilters = false, fieldErrors = {}, itineraryContext }: Props) {
  const router = useRouter();
  const id = useId();
  const [mode, setMode] = useState(initial?.country ? "country" : "city");
  const [city, setCity] = useState(initial?.city ?? defaultCity ?? "");
  const [country, setCountry] = useState(initial?.country ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const today = new Date().toISOString().slice(0, 10);
  const err = (name: string) => errors[name] ?? fieldErrors[name];
  return (
    <form noValidate className="grid gap-4 rounded-card bg-card p-5 sm:grid-cols-2 lg:grid-cols-4" onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const next: Record<string, string> = {};
      const checkIn = String(data.get("checkIn") ?? "");
      const checkOut = String(data.get("checkOut") ?? "");
      const destination = mode === "city" ? city : country;
      if (!itineraryContext && !destination) next[mode] = "Choose a destination.";
      if (!checkIn || checkIn < today) next.checkIn = "Choose today or a later date.";
      if (!checkOut || checkOut <= checkIn) next.checkOut = "Check-out must be after check-in.";
      for (const name of ["guests", "rooms"]) {
        const v = Number(data.get(name));
        if (!Number.isInteger(v) || v < 1) next[name] = "Enter a whole number of at least 1.";
      }
      for (const name of ["minPrice", "maxPrice", "minRating"]) {
        const raw = data.get(name);
        if (raw === null || raw === "") continue;
        const v = Number(raw);
        if (!Number.isFinite(v) || v < (name === "minRating" ? 1 : 0) || (name === "minRating" && v > 5)) next[name] = "Enter a valid value.";
      }
      if (data.get("minPrice") && data.get("maxPrice") && Number(data.get("minPrice")) > Number(data.get("maxPrice"))) next.maxPrice = "Maximum price must be at least the minimum.";
      setErrors(next);
      if (Object.keys(next).length) return;
      const params = new URLSearchParams(itineraryContext ? { group: String(itineraryContext.group) } : { [mode]: destination });
      for (const [key, value] of data.entries()) if (typeof value === "string" && value !== "") params.set(key, value);
      router.push(`${itineraryContext?.path ?? "/hotels"}?${params}`);
    }}>
      {itineraryContext ? <FormField id={`${id}-context-city`} label="Destination"><Input readOnly value={itineraryContext.cityLabel} /></FormField> : <>
      <FormField id={`${id}-mode`} label="Search by"><select className="min-h-touch rounded-field border bg-background px-3" value={mode} onChange={e => setMode(e.target.value)}><option value="city">City</option><option value="country">Country</option></select></FormField>
      {mode === "city" ? <FormField id={`${id}-city`} label="City" error={err("city")}><CitySelect value={city || null} valueLabel={city === defaultCity ? defaultCityLabel ?? undefined : undefined} onChange={v => setCity(v ?? "")} /></FormField> : <FormField id={`${id}-country`} label="Country" error={err("country")}><CountrySelect value={country || null} onChange={v => setCountry(v ?? "")} /></FormField>}
      </>}
      <FormField id={`${id}-in`} label="Check-in" error={err("checkIn")}><Input name="checkIn" readOnly={Boolean(itineraryContext)} type="date" min={today} defaultValue={initial?.checkIn ?? ""} /></FormField>
      <FormField id={`${id}-out`} label="Check-out" error={err("checkOut")}><Input name="checkOut" readOnly={Boolean(itineraryContext)} type="date" min={today} defaultValue={initial?.checkOut ?? ""} /></FormField>
      <FormField id={`${id}-guests`} label="Guests" error={err("guests")}><Input name="guests" type="number" min={1} defaultValue={initial?.guests ?? 1} /></FormField>
      <FormField id={`${id}-rooms`} label="Rooms" error={err("rooms")}><Input name="rooms" type="number" min={1} defaultValue={initial?.rooms ?? 1} /></FormField>
      {showFilters && <>
        <FormField id={`${id}-min`} label="Minimum price/night" error={err("minPrice")}><Input name="minPrice" type="number" min={0} step="any" defaultValue={initial?.minPrice} /></FormField>
        <FormField id={`${id}-max`} label="Maximum price/night" error={err("maxPrice")}><Input name="maxPrice" type="number" min={0} step="any" defaultValue={initial?.maxPrice} /></FormField>
        <FormField id={`${id}-rating`} label="Minimum guest rating" error={err("minRating")}><Input name="minRating" type="number" min={1} max={5} step="any" defaultValue={initial?.minRating} /></FormField>
        <FormField id={`${id}-sort`} label="Sort by"><select name="sortBy" defaultValue={initial?.sortBy ?? "price"} className="min-h-touch rounded-field border bg-background px-3"><option value="price">Price</option><option value="rating">Rating</option></select></FormField>
        <FormField id={`${id}-order`} label="Order"><select name="order" defaultValue={initial?.order ?? ""} className="min-h-touch rounded-field border bg-background px-3"><option value="">Recommended</option><option value="asc">Low to high</option><option value="desc">High to low</option></select></FormField>
      </>}
      <Button type="submit" className="self-end">Search hotels</Button>
    </form>
  );
}
