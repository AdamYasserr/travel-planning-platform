"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { FormField } from "@/components/shared/form-field";
import { CitySelect } from "@/components/shared/reference-selects";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { todayIsoDate } from "@/lib/dates";

import type { HotelSearchFormProps } from "../search-forms";

const hotelSchema = z
  .object({
    city: z.string().min(1, "Choose a city."),
    checkIn: z.string().min(1, "Choose a check-in date."),
    checkOut: z.string().min(1, "Choose a check-out date."),
    guests: z.coerce.number<string>().int().min(1, "At least 1 guest.").max(20, "Up to 20 guests."),
  })
  .refine((v) => v.checkIn >= todayIsoDate(), { path: ["checkIn"], message: "Choose today or a later date." })
  .refine((v) => !v.checkIn || !v.checkOut || v.checkOut > v.checkIn, { path: ["checkOut"], message: "Check-out must be after check-in." });

/** Stand-in hotel search (P3 replaces it). Builds /hotels?city=&checkIn=&checkOut=&guests=. */
export function HotelQuickSearch({ defaultCity = null, defaultCityLabel = null }: HotelSearchFormProps) {
  const router = useRouter();
  const form = useForm<z.input<typeof hotelSchema>, unknown, z.output<typeof hotelSchema>>({
    resolver: zodResolver(hotelSchema),
    mode: "onBlur",
    defaultValues: { city: defaultCity ?? "", checkIn: "", checkOut: "", guests: "1" },
  });
  const { errors } = form.formState;

  useEffect(() => form.setValue("city", defaultCity ?? ""), [defaultCity, form]);

  const onSubmit = form.handleSubmit((v) => {
    const params = new URLSearchParams({ city: v.city, checkIn: v.checkIn, checkOut: v.checkOut, guests: String(v.guests) });
    router.push(`/hotels?${params.toString()}`);
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4 md:grid-cols-2 lg:grid-cols-[1fr_11rem_11rem_7rem_auto] lg:items-start">
      <Controller
        control={form.control}
        name="city"
        render={({ field }) => (
          <FormField id="search-city" label="City" error={errors.city?.message}>
            <CitySelect
              value={field.value || null}
              valueLabel={field.value === defaultCity ? (defaultCityLabel ?? undefined) : undefined}
              onChange={(id) => field.onChange(id ?? "")}
            />
          </FormField>
        )}
      />
      <FormField id="search-checkin" label="Check-in" error={errors.checkIn?.message}>
        <Input type="date" min={todayIsoDate()} className="tabular" {...form.register("checkIn")} />
      </FormField>
      <FormField id="search-checkout" label="Check-out" error={errors.checkOut?.message}>
        <Input type="date" min={todayIsoDate()} className="tabular" {...form.register("checkOut")} />
      </FormField>
      <FormField id="search-guests" label="Guests" error={errors.guests?.message}>
        <Input type="number" min={1} max={20} inputMode="numeric" className="tabular" {...form.register("guests")} />
      </FormField>
      <Button type="submit" className="md:col-span-2 lg:col-span-1 lg:self-end">
        Search hotels
      </Button>
    </form>
  );
}
