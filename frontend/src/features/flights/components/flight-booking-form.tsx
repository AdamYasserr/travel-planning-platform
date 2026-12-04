"use client";

import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";

import {
  createFlightBookingHold,
  type FlightBookingHold,
} from "../booking-api";
import { errorMessage } from "@/lib/api/errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const passengerSchema = z
  .object({
    fullName: z.string().trim().min(1, "Enter the passenger’s full name."),
    dateOfBirth: z.string().min(1, "Enter the passenger’s date of birth."),
    nationality: z
      .string()
      .trim()
      .regex(/^[A-Za-z]{2,3}$/, "Enter a 2 or 3 letter country code, such as EG."),
    passportNumber: z.string(),
    passportExpiry: z.string(),
    nationalId: z.string(),
    extraBagsOutbound: z.number().int().min(0).max(99),
    extraBagsReturn: z.number().int().min(0).max(99),
  })
  .superRefine((passenger, context) => {
    const hasPassport = passenger.passportNumber.trim().length > 0;
    const hasNationalId = passenger.nationalId.trim().length > 0;

    if (hasPassport === hasNationalId) {
      context.addIssue({
        code: "custom",
        path: ["passportNumber"],
        message: "Enter either a passport number or a national ID.",
      });
    }

    if (hasPassport && !/^[A-Za-z0-9]{6,9}$/.test(passenger.passportNumber)) {
      context.addIssue({
        code: "custom",
        path: ["passportNumber"],
        message: "Passport numbers must be 6–9 letters or digits.",
      });
    }

    if (hasPassport && !passenger.passportExpiry) {
      context.addIssue({
        code: "custom",
        path: ["passportExpiry"],
        message: "Enter the passport expiry date.",
      });
    }

    if (hasNationalId && !/^[A-Za-z0-9-]{4,20}$/.test(passenger.nationalId)) {
      context.addIssue({
        code: "custom",
        path: ["nationalId"],
        message: "National IDs must be 4–20 letters, digits, or hyphens.",
      });
    }
  });

const bookingSchema = z.object({
  passengers: z.array(passengerSchema).min(1).max(18),
 policiesAccepted: z.boolean().refine(
  (accepted) => accepted,
  "Accept the flight policies to continue.",
),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

const emptyPassenger = {
  fullName: "",
  dateOfBirth: "",
  nationality: "",
  passportNumber: "",
  passportExpiry: "",
  nationalId: "",
  extraBagsOutbound: 0,
extraBagsReturn: 0,
};

type ExtraBaggagePolicy = {
  pricePerExtraBag: number;
  maxExtraBagsPerPassenger: number;
  maxWeightPerBagKg: number;
  currency: string;
};
export function FlightBookingForm({
  flightId,
  cabinId,
  returnFlightId,
  returnCabinId,
  outboundBaggagePolicy,
  returnBaggagePolicy,
}: {
  flightId: string;
  cabinId: string;
  returnFlightId?: string;
  returnCabinId?: string;
  outboundBaggagePolicy: ExtraBaggagePolicy | null;
  returnBaggagePolicy: ExtraBaggagePolicy | null;
}) {
const [hold, setHold] = useState<FlightBookingHold | null>(null);  const [heldPassengers, setHeldPassengers] =
  useState<BookingFormValues["passengers"]>([]);
  const [submitError, setSubmitError] = useState("");

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      passengers: [emptyPassenger],
      policiesAccepted: false,
    },
  });

  const passengers = useFieldArray({
    control: form.control,
    name: "passengers",
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitError("");
    setHold(null);

    try {
      const createdHold = await createFlightBookingHold({
        outbound: { flightId, cabinId },
        ...(returnFlightId && returnCabinId
  ? {
      return: {
        flightId: returnFlightId,
        cabinId: returnCabinId,
      },
    }
  : {}),
        passengers: values.passengers.map((passenger) => ({
          fullName: passenger.fullName.trim(),
          dateOfBirth: passenger.dateOfBirth,
          nationality: passenger.nationality.trim().toUpperCase(),
          extraBags: {
  outbound: passenger.extraBagsOutbound,
  ...(returnFlightId && returnCabinId
    ? { return: passenger.extraBagsReturn }
    : {}),
},
          ...(passenger.passportNumber.trim()
            ? {
                passportNumber: passenger.passportNumber.trim().toUpperCase(),
                passportExpiry: passenger.passportExpiry,
              }
            : { nationalId: passenger.nationalId.trim() }),
        })),
        policiesAccepted: values.policiesAccepted,
      });

      setHold(createdHold);
      setHeldPassengers(values.passengers);
    } catch (error) {
      setSubmitError(errorMessage(error));
    }
  });
if (hold) {
  return (
    <section
      role="status"
      aria-live="polite"
      className="space-y-5 rounded-card bg-tint-sage p-6"
    >
      <div>
        <h2 className="text-xl font-semibold">Review your booking</h2>
        <p className="mt-2">Reference: {hold.reference}</p>
        <p>
          Hold expires: {new Date(hold.holdExpiresAt).toLocaleString()}
        </p>
      </div>

      <div>
        <h3 className="font-semibold">Passengers and baggage</h3>
        <ul className="mt-2 space-y-2">
          {heldPassengers.map((passenger, index) => (
            <li key={`${passenger.fullName}-${index}`}>
              {passenger.fullName} · DOB {passenger.dateOfBirth} ·{" "}
              {passenger.extraBagsOutbound} outbound extra bag(s)
              {returnFlightId && returnCabinId
                ? ` · ${passenger.extraBagsReturn} return extra bag(s)`
                : ""}
            </li>
          ))}
        </ul>
      </div>

      <p className="text-lg font-semibold">
        Total:{" "}
        {new Intl.NumberFormat(undefined, {
          style: "currency",
          currency: hold.currency,
        }).format(hold.totalPrice)}
      </p>

      <Link
        href={`/checkout/flight/${hold._id}`}
        className="inline-flex min-h-touch items-center justify-center rounded-pill bg-action px-5 font-semibold text-on-action hover:opacity-90"
      >
        Continue to payment
      </Link>
    </section>
  );
}
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="space-y-4">
        {passengers.fields.map((passenger, index) => (
          <fieldset key={passenger.id} className="space-y-4 rounded-card bg-surface p-5">
            <div className="flex items-center justify-between gap-3">
              <legend className="font-semibold">Passenger {index + 1}</legend>

              {passengers.fields.length > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => passengers.remove(index)}
                >
                  Remove
                </Button>
              )}
            </div>

            <label className="block space-y-2">
              <span>Full legal name</span>
              <Input {...form.register(`passengers.${index}.fullName`)} />
              <span className="text-sm text-warning-ink">
                {form.formState.errors.passengers?.[index]?.fullName?.message}
              </span>
            </label>

            <label className="block space-y-2">
              <span>Date of birth</span>
              <Input
                type="date"
                {...form.register(`passengers.${index}.dateOfBirth`)}
              />
              <span className="text-sm text-warning-ink">
                {form.formState.errors.passengers?.[index]?.dateOfBirth?.message}
              </span>
            </label>

            <label className="block space-y-2">
              <span>Nationality country code</span>
              <Input
                placeholder="EG"
                autoComplete="country"
                {...form.register(`passengers.${index}.nationality`)}
              />
              <span className="text-sm text-warning-ink">
                {form.formState.errors.passengers?.[index]?.nationality?.message}
              </span>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-2">
                <span>Passport number (if using passport)</span>
                <Input
                  autoComplete="off"
                  {...form.register(`passengers.${index}.passportNumber`)}
                />
                <span className="text-sm text-warning-ink">
                  {form.formState.errors.passengers?.[index]?.passportNumber?.message}
                </span>
              </label>

              <label className="block space-y-2">
                <span>Passport expiry date</span>
                <Input
                  type="date"
                  {...form.register(`passengers.${index}.passportExpiry`)}
                />
                <span className="text-sm text-warning-ink">
                  {form.formState.errors.passengers?.[index]?.passportExpiry?.message}
                </span>
              </label>
            </div>

            <label className="block space-y-2">
              <span>National ID (if not using a passport)</span>
              <Input
                autoComplete="off"
                {...form.register(`passengers.${index}.nationalId`)}
              />
              <span className="text-sm text-warning-ink">
                {form.formState.errors.passengers?.[index]?.nationalId?.message}
              </span>
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
  <label className="block space-y-2">
   <span>
  Outbound extra bags (max{" "}
  {outboundBaggagePolicy?.maxExtraBagsPerPassenger ?? 0}; up to{" "}
  {outboundBaggagePolicy?.maxWeightPerBagKg ?? 0} kg per bag;{" "}
  {outboundBaggagePolicy
    ? new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: outboundBaggagePolicy.currency,
      }).format(outboundBaggagePolicy.pricePerExtraBag)
    : "unavailable"}{" "}
  each)
</span>
    <Input
      type="number"
      min={0}
      max={outboundBaggagePolicy?.maxExtraBagsPerPassenger ?? 0}
      disabled={!outboundBaggagePolicy}
      {...form.register(`passengers.${index}.extraBagsOutbound`, {
        valueAsNumber: true,
      })}
    />
  </label>

  {returnFlightId && returnCabinId && (
    <label className="block space-y-2">
      <span>
  Return extra bags (max{" "}
  {returnBaggagePolicy?.maxExtraBagsPerPassenger ?? 0}; up to{" "}
  {returnBaggagePolicy?.maxWeightPerBagKg ?? 0} kg per bag;{" "}
  {returnBaggagePolicy
    ? new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: returnBaggagePolicy.currency,
      }).format(returnBaggagePolicy.pricePerExtraBag)
    : "unavailable"}{" "}
  each)
</span>
      <Input
        type="number"
        min={0}
        max={returnBaggagePolicy?.maxExtraBagsPerPassenger ?? 0}
        disabled={!returnBaggagePolicy}
        {...form.register(`passengers.${index}.extraBagsReturn`, {
          valueAsNumber: true,
        })}
      />
    </label>
  )}
</div>
          </fieldset>
        ))}
      </div>

      {passengers.fields.length < 18 && (
        <Button
          type="button"
          variant="outline"
          onClick={() => passengers.append({ ...emptyPassenger })}
        >
          Add another passenger
        </Button>
      )}

      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          className="mt-1 size-4"
          {...form.register("policiesAccepted")}
        />
        <span>I accept the flight’s baggage and cancellation policies.</span>
      </label>

      <p className="text-sm text-warning-ink">
        {form.formState.errors.policiesAccepted?.message}
      </p>

      {submitError && (
        <p role="alert" className="rounded-card bg-warning-tint p-4 text-warning-ink">
          {submitError}
        </p>
      )}

      <Button type="submit" disabled={form.formState.isSubmitting}>
        {form.formState.isSubmitting ? "Creating hold…" : "Continue to payment"}
      </Button>
    </form>
  );
}