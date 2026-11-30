"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { FormAlert, FormField } from "@/components/shared/form-field";
import { AirportSelect } from "@/components/shared/reference-selects";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth/auth-provider";
import { localToUtc } from "@/lib/dates";
import { applyApiErrors } from "@/lib/forms";

import { createFlight } from "../api";

const schema = z.object({
  flightNumber: z.string().trim().min(1, "Enter the flight number"),
  departureAirport: z.string().min(1, "Choose the departure airport"),
  arrivalAirport: z.string().min(1, "Choose the arrival airport"),
  departureTime: z.string().min(1, "Enter the departure date and time"),
  arrivalTime: z.string().min(1, "Enter the arrival date and time"),
});
type Values = z.infer<typeof schema>;

const FIELDS = ["flightNumber", "departureAirport", "arrivalAirport", "departureTime", "arrivalTime"] as const;

/** Order matters: the first pattern that matches the backend message wins. */
const MESSAGE_TO_FIELD = {
  arrivalAirport: /airports must differ/i,
  arrivalTime: /arrival time/i,
  departureTime: /departure time|invalid flight date/i,
  flightNumber: /flight number|duplicate/i,
} as const;

/** FLT-03: create a flight. Times are typed in each airport's local time (GEN-06). */
export function CreateFlightForm() {
  const router = useRouter();
  const { user } = useAuth();
  const [zones, setZones] = useState<{ departure?: string; arrival?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    defaultValues: { flightNumber: "", departureAirport: "", arrivalAirport: "", departureTime: "", arrivalTime: "" },
  });
  const { errors, isSubmitting } = form.formState;
    const departureCode = useWatch({ control: form.control, name: "departureAirport" });
  const arrivalCode = useWatch({ control: form.control, name: "arrivalAirport" });

  const zoneHint = (code: string, zone?: string) =>
    code && zone ? `Enter the local time at ${code} (${zone}).` : "Choose the airport first to see its time zone.";

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);

    const airlineId = user?.airlineId;
    if (!airlineId) {
      setFormError("Your account is not linked to an airline. Ask an administrator to link it.");
      return;
    }
    if (!zones.departure || !zones.arrival) {
      setFormError("Choose both airports again so their time zones can load.");
      return;
    }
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

    try {
      const created = await createFlight({
        flightNumber: values.flightNumber.trim(),
        airlineId,
        departureAirport: values.departureAirport,
        arrivalAirport: values.arrivalAirport,
        departureTime: departureUtc,
        arrivalTime: arrivalUtc,
      });
      // Safety check: the server echoes the local time it stored. If it differs, the time conversion is off.
      const stored = created.departureTimeLocal?.slice(0, 16);
      if (stored && stored !== values.departureTime) {
        toast.warning(`Saved, but the server shows departure as ${stored.replace("T", " ")}. Check the time.`);
      } else {
        toast.success(`Flight ${created.flightNumber} created`);
      }
      router.push("/moderator/airline/flights");
    } catch (error) {
      setFormError(applyApiErrors(error, form.setError, FIELDS, MESSAGE_TO_FIELD));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex max-w-prose flex-col gap-5 rounded-card bg-surface p-6">
      <FormAlert>{formError}</FormAlert>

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
              onChange={(code, airport) => {
                field.onChange(code ?? "");
                setZones((z) => ({ ...z, departure: airport?.timeZone }));
              }}
            />
          </FormField>
        )}
      />

      <FormField
        id="departureTime"
        label="Departure (local time)"
        required
        hint={zoneHint(departureCode, zones.departure)}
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
              onChange={(code, airport) => {
                field.onChange(code ?? "");
                setZones((z) => ({ ...z, arrival: airport?.timeZone }));
              }}
            />
          </FormField>
        )}
      />

      <FormField
        id="arrivalTime"
        label="Arrival (local time)"
        required
        hint={zoneHint(arrivalCode, zones.arrival)}
        error={errors.arrivalTime?.message}
      >
        <Input type="datetime-local" {...form.register("arrivalTime")} />
      </FormField>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting ? "Creating…" : "Create flight"}
        </Button>
        <Button asChild variant="secondary">
          <Link href="/moderator/airline/flights">Cancel</Link>
        </Button>
      </div>
    </form>
  );
}