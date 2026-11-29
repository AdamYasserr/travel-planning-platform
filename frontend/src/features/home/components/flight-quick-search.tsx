"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { FormField } from "@/components/shared/form-field";
import { AirportSelect } from "@/components/shared/reference-selects";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { todayIsoDate } from "@/lib/dates";

import { findDestination } from "../destinations";
import type { FlightSearchFormProps } from "../search-forms";

/** "Dubai (DXB)" for a pin airport, so the field reads well before its options load. */
const airportLabel = (iata: string) => {
  const d = findDestination(iata);
  return d ? `${d.city} (${d.iata})` : undefined;
};

const flightSchema = z
  .object({
    origin: z.string().min(3, "Choose where you fly from."),
    destination: z.string().min(3, "Choose where you fly to."),
    departureDate: z.string().min(1, "Choose a departure date."),
    adults: z.coerce.number<string>().int().min(1, "At least 1 adult.").max(9, "Up to 9 adults."),
  })
  .refine((v) => v.origin !== v.destination, { path: ["destination"], message: "Pick a destination different from the origin." })
  .refine((v) => v.departureDate >= todayIsoDate(), { path: ["departureDate"], message: "Choose today or a later date." });

/** Stand-in flight search (P2 replaces it). Builds /flights?origin=&destination=&departureDate=&adults=. */
export function FlightQuickSearch({ defaultOrigin = "", defaultDestination = null }: FlightSearchFormProps) {
  const router = useRouter();
  const form = useForm<z.input<typeof flightSchema>, unknown, z.output<typeof flightSchema>>({
    resolver: zodResolver(flightSchema),
    mode: "onBlur",
    defaultValues: { origin: defaultOrigin, destination: defaultDestination ?? "", departureDate: "", adults: "1" },
  });
  const { errors } = form.formState;

  useEffect(() => form.setValue("origin", defaultOrigin), [defaultOrigin, form]);
  useEffect(() => form.setValue("destination", defaultDestination ?? ""), [defaultDestination, form]);

  const onSubmit = form.handleSubmit((v) => {
    const params = new URLSearchParams({ origin: v.origin, destination: v.destination, departureDate: v.departureDate, adults: String(v.adults) });
    router.push(`/flights?${params.toString()}`);
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4 md:grid-cols-2 lg:grid-cols-[1fr_1fr_11rem_7rem_auto] lg:items-start">
      <Controller
        control={form.control}
        name="origin"
        render={({ field }) => (
          <FormField id="search-origin" label="From" error={errors.origin?.message}>
            <AirportSelect
              value={field.value || null}
              valueLabel={airportLabel(field.value)}
              onChange={(code) => field.onChange(code ?? "")}
            />
          </FormField>
        )}
      />
      <Controller
        control={form.control}
        name="destination"
        render={({ field }) => (
          <FormField id="search-destination" label="To" error={errors.destination?.message}>
            <AirportSelect
              value={field.value || null}
              valueLabel={airportLabel(field.value)}
              onChange={(code) => field.onChange(code ?? "")}
            />
          </FormField>
        )}
      />
      <FormField id="search-date" label="Departure" error={errors.departureDate?.message}>
        <Input type="date" min={todayIsoDate()} className="tabular" {...form.register("departureDate")} />
      </FormField>
      <FormField id="search-adults" label="Adults" error={errors.adults?.message}>
        <Input type="number" min={1} max={9} inputMode="numeric" className="tabular" {...form.register("adults")} />
      </FormField>
      <Button type="submit" className="md:col-span-2 lg:col-span-1 lg:self-end">
        Search flights
      </Button>
    </form>
  );
}
