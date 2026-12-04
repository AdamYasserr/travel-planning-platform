"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { AirportSelect } from "@/components/shared/reference-selects";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import type { FlightSearchQuery } from "../types";

const cabinClasses = [
  "Economy",
  "Premium Economy",
  "Business",
  "First",
] as const;

const flightSearchSchema = z
  .object({
    origin: z.string().min(1, "Choose a departure airport."),
    destination: z.string().min(1, "Choose an arrival airport."),
    departureDate: z.string().min(1, "Choose a departure date."),
    returnDate: z.string(),
    adults: z.number().int().min(1).max(9),
    children: z.number().int().min(0).max(9),
    infants: z.number().int().min(0).max(9),
    cabinClass: z.union([z.enum(cabinClasses), z.literal("")]),
  })
  .superRefine((values, context) => {
    if (values.origin === values.destination) {
      context.addIssue({
        code: "custom",
        path: ["destination"],
        message: "Choose a different arrival airport.",
      });
    }

    if (values.returnDate && values.returnDate < values.departureDate) {
      context.addIssue({
        code: "custom",
        path: ["returnDate"],
        message: "Return date must be on or after departure date.",
      });
    }

    if (values.infants > values.adults) {
      context.addIssue({
        code: "custom",
        path: ["infants"],
        message: "Infants cannot outnumber adults.",
      });
    }
  });

type FlightSearchFormValues = z.infer<typeof flightSearchSchema>;

export interface FlightSearchFormProps {
  defaultOrigin?: string;
  defaultDestination?: string | null;
  initialQuery?: Partial<FlightSearchQuery>;
  destinationCityId?: string;
}

export function FlightSearchForm({
  defaultOrigin,
  defaultDestination,
  initialQuery,
  destinationCityId
}: FlightSearchFormProps) {
  const router = useRouter();
  const [originTimeZone, setOriginTimeZone] = useState<string | null>(null);

  const form = useForm<FlightSearchFormValues>({
    resolver: zodResolver(flightSearchSchema),
    mode: "onBlur",
    defaultValues: {
      origin: initialQuery?.origin ?? defaultOrigin ?? "",
      destination:
        initialQuery?.destination ?? defaultDestination ?? "",
      departureDate: initialQuery?.departureDate ?? "",
      returnDate: initialQuery?.returnDate ?? "",
      adults: initialQuery?.adults ?? 1,
      children: initialQuery?.children ?? 0,
      infants: initialQuery?.infants ?? 0,
      cabinClass: initialQuery?.cabinClass ?? "",
    },
  });

  const onSubmit = form.handleSubmit((values) => {
    const params = new URLSearchParams({
      origin: values.origin,
      destination: values.destination,
      departureDate: values.departureDate,
      adults: String(values.adults),
      children: String(values.children),
      infants: String(values.infants),
    });

    if (values.returnDate) {
      params.set("returnDate", values.returnDate);
    }

    if (values.cabinClass) {
      params.set("cabinClass", values.cabinClass);
    }

    router.push(`/flights?${params.toString()}`);
  });

  return (
    <form
      onSubmit={onSubmit}
      className="grid gap-5 rounded-card bg-surface p-5 sm:p-7"
      noValidate
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Controller
          control={form.control}
          name="origin"
          render={({ field }) => (
            <FormField
              id="origin"
              label="From"
              required
              error={form.formState.errors.origin?.message}
              hint={
                originTimeZone
                  ? `Departure date uses ${originTimeZone} local time.`
                  : "Departure date is local to the departure airport."
              }
            >
              <AirportSelect
                value={field.value || null}
                onChange={(value, airport) => {
                  field.onChange(value ?? "");
                  setOriginTimeZone(airport?.timeZone ?? null);
                }}
                placeholder="Search departure airport"
                aria-required={true}
              />
            </FormField>
          )}
        />

        <Controller
          control={form.control}
          name="destination"
          render={({ field }) => (
            <FormField
              id="destination"
              label="To"
              required
              error={form.formState.errors.destination?.message}
            >
              <AirportSelect
                value={field.value || null}
                onChange={(value) => field.onChange(value ?? "")}
                placeholder="Search arrival airport"
                aria-required={true}
                cityId={destinationCityId}
              />
            </FormField>
          )}
        />

        <FormField
          id="departureDate"
          label="Departure date"
          required
          error={form.formState.errors.departureDate?.message}
        >
          <Input
            type="date"
            required
            {...form.register("departureDate")}
          />
        </FormField>

        <FormField
          id="returnDate"
          label="Return date"
          hint="Leave blank for a one-way trip."
          error={form.formState.errors.returnDate?.message}
        >
          <Input type="date" {...form.register("returnDate")} />
        </FormField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <FormField
          id="adults"
          label="Adults (12+)"
          required
          error={form.formState.errors.adults?.message}
        >
          <Input
            type="number"
            min={1}
            max={9}
            required
            {...form.register("adults", { valueAsNumber: true })}
          />
        </FormField>

        <FormField
          id="children"
          label="Children (2–11)"
          error={form.formState.errors.children?.message}
        >
          <Input
            type="number"
            min={0}
            max={9}
            {...form.register("children", { valueAsNumber: true })}
          />
        </FormField>

        <FormField
          id="infants"
          label="Infants (under 2)"
          hint="Infants do not occupy a seat."
          error={form.formState.errors.infants?.message}
        >
          <Input
            type="number"
            min={0}
            max={9}
            {...form.register("infants", { valueAsNumber: true })}
          />
        </FormField>

        <FormField id="cabinClass" label="Cabin">
          <Controller
            control={form.control}
            name="cabinClass"
            render={({ field }) => (
              <select
                id="cabinClass"
                value={field.value}
                onChange={field.onChange}
                className="h-touch w-full rounded-field bg-page px-4 text-body text-ink focus-visible:focus-ring"
              >
                <option value="">Any cabin</option>
                {cabinClasses.map((cabinClass) => (
                  <option key={cabinClass} value={cabinClass}>
                    {cabinClass}
                  </option>
                ))}
              </select>
            )}
          />
        </FormField>
      </div>

      <div>
        <Button type="submit" disabled={form.formState.isSubmitting}>
          Search flights
        </Button>
      </div>
    </form>
  );
}