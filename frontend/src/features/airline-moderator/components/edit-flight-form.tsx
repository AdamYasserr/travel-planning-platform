"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { FormAlert, FormField } from "@/components/shared/form-field";
import { AirportSelect } from "@/components/shared/reference-selects";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { localToUtc } from "@/lib/dates";
import { applyApiErrors } from "@/lib/forms";

import { updateFlight } from "../api";
import type { FlightDetails, UpdateFlightInput } from "../types";

const schema = z.object({
  flightNumber: z.string().trim().min(1, "Enter the flight number"),
  departureAirport: z.string().min(1, "Choose the departure airport"),
  arrivalAirport: z.string().min(1, "Choose the arrival airport"),
  departureTime: z.string().min(1, "Enter the departure date and time"),
  arrivalTime: z.string().min(1, "Enter the arrival date and time"),
});
type Values = z.infer<typeof schema>;

const FIELDS = ["flightNumber", "departureAirport", "arrivalAirport", "departureTime", "arrivalTime"] as const;

const MESSAGE_TO_FIELD = {
  arrivalAirport: /airports must differ/i,
  arrivalTime: /arrival time/i,
  departureTime: /departure time|invalid flight date/i,
  flightNumber: /flight number|duplicate/i,
} as const;

interface Props {
  flight: FlightDetails;
  /** FLT-05: airports are locked once the flight has any booking. */
  airportsLocked: boolean;
  /** Only Scheduled flights that have not departed can be edited (FLT-30). */
  editable: boolean;
  onSaved: () => void;
}

/** FLT-05: edit times and flight number (and the airports until the first booking). */
export function EditFlightForm({ flight, airportsLocked, editable, onSaved }: Props) {
  const [zones, setZones] = useState({ departure: flight.departure.timeZone, arrival: flight.arrival.timeZone });
  const [formError, setFormError] = useState<string | null>(null);

  const defaults: Values = {
    flightNumber: flight.flightNumber,
    departureAirport: flight.departure.airport.iata_code,
    arrivalAirport: flight.arrival.airport.iata_code,
    departureTime: flight.departure.local.slice(0, 16),
    arrivalTime: flight.arrival.local.slice(0, 16),
  };

  const form = useForm<Values>({ resolver: zodResolver(schema), mode: "onBlur", defaultValues: defaults });
  const { errors, isSubmitting } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);

    if (values.departureAirport === values.arrivalAirport) {
      form.setError("arrivalAirport", { type: "validate", message: "Departure and arrival airports must differ" }, { shouldFocus: true });
      return;
    }

    const departureUtc = localToUtc(values.departureTime, zones.departure);
    const arrivalUtc = localToUtc(values.arrivalTime, zones.arrival);
    if (new Date(departureUtc) <= new Date()) {
      form.setError("departureTime", { type: "validate", message: "Departure must be in the future" }, { shouldFocus: true });
      return;
    }
    if (new Date(arrivalUtc) <= new Date(departureUtc)) {
      form.setError(
        "arrivalTime",
        { type: "validate", message: "Arrival must be after departure. Each time is in its own airport's zone." },
        { shouldFocus: true },
      );
      return;
    }

    // Send only what changed. A changed airport also re-sends its time (the zone changed).
    const payload: UpdateFlightInput = {};
    const departureChanged = values.departureAirport !== defaults.departureAirport;
    const arrivalChanged = values.arrivalAirport !== defaults.arrivalAirport;
    if (values.flightNumber.trim() !== defaults.flightNumber) payload.flightNumber = values.flightNumber.trim();
    if (departureChanged) payload.departureAirport = values.departureAirport;
    if (arrivalChanged) payload.arrivalAirport = values.arrivalAirport;
    if (departureChanged || values.departureTime !== defaults.departureTime) payload.departureTime = departureUtc;
    if (arrivalChanged || values.arrivalTime !== defaults.arrivalTime) payload.arrivalTime = arrivalUtc;

    if (Object.keys(payload).length === 0) {
      toast.info("Nothing to save. You have not changed anything.");
      return;
    }

    try {
      await updateFlight(flight.id, payload);
      toast.success(
        payload.departureTime || payload.arrivalTime
          ? "Flight updated. Passengers with confirmed bookings are notified of the new times."
          : "Flight updated",
      );
      onSaved();
    } catch (error) {
      setFormError(applyApiErrors(error, form.setError, FIELDS, MESSAGE_TO_FIELD));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex max-w-prose flex-col gap-5 rounded-card bg-surface p-6">
      <h2 className="text-title font-semibold text-ink">Flight details</h2>

      {!editable ? (
        <FormAlert tone="info">
          Only Scheduled flights that have not departed can be edited. This flight is {flight.status.toLowerCase()}, so the form is read-only.
        </FormAlert>
      ) : null}
      {editable && airportsLocked ? (
        <FormAlert tone="info">Airports are locked because this flight already has bookings. You can still change times and the flight number.</FormAlert>
      ) : null}
      <FormAlert>{formError}</FormAlert>

      <fieldset disabled={!editable} className="flex flex-col gap-5">
        <FormField id="flightNumber" label="Flight number" required error={errors.flightNumber?.message}>
          <Input autoComplete="off" {...form.register("flightNumber")} />
        </FormField>

        <Controller
          control={form.control}
          name="departureAirport"
          render={({ field }) => (
            <FormField id="departureAirport" label="From" required error={errors.departureAirport?.message}>
              <AirportSelect
                value={field.value || null}
                valueLabel={`${flight.departure.airport.name} (${flight.departure.airport.iata_code})`}
                disabled={!editable || airportsLocked}
                onChange={(code, airport) => {
                  field.onChange(code ?? "");
                  if (airport) setZones((z) => ({ ...z, departure: airport.timeZone }));
                }}
              />
            </FormField>
          )}
        />

        <FormField
          id="departureTime"
          label="Departure (local time)"
          required
          hint={`Local time at ${form.getValues("departureAirport")} (${zones.departure}).`}
          error={errors.departureTime?.message}
        >
          <Input type="datetime-local" {...form.register("departureTime")} />
        </FormField>

        <Controller
          control={form.control}
          name="arrivalAirport"
          render={({ field }) => (
            <FormField id="arrivalAirport" label="To" required error={errors.arrivalAirport?.message}>
              <AirportSelect
                value={field.value || null}
                valueLabel={`${flight.arrival.airport.name} (${flight.arrival.airport.iata_code})`}
                disabled={!editable || airportsLocked}
                onChange={(code, airport) => {
                  field.onChange(code ?? "");
                  if (airport) setZones((z) => ({ ...z, arrival: airport.timeZone }));
                }}
              />
            </FormField>
          )}
        />

        <FormField
          id="arrivalTime"
          label="Arrival (local time)"
          required
          hint={`Local time at ${form.getValues("arrivalAirport")} (${zones.arrival}).`}
          error={errors.arrivalTime?.message}
        >
          <Input type="datetime-local" {...form.register("arrivalTime")} />
        </FormField>
      </fieldset>

      {editable ? (
        <div>
          <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
            {isSubmitting ? "Saving…" : "Save changes"}
          </Button>
        </div>
      ) : null}
    </form>
  );
}