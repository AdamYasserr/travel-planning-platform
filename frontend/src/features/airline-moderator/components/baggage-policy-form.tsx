"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { FormAlert, FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { applyApiErrors } from "@/lib/forms";
import { PLATFORM_CURRENCY } from "@/lib/money";

import { saveBaggagePolicy } from "../api";
import type { BaggagePolicy } from "../types";

const schema = z
  .object({
    carryOnAllowanceKg: z.string(),
    checkedBaggageAllowanceKg: z.string(),
    pricePerExtraBag: z.string(),
    maxExtraBagsPerPassenger: z.string(),
  })
  .superRefine((v, ctx) => {
    const check = (field: keyof typeof v, ok: (n: number) => boolean, message: string) => {
      const raw = v[field].trim();
      if (raw === "" || !Number.isFinite(Number(raw)) || !ok(Number(raw))) {
        ctx.addIssue({ code: "custom", path: [field], message });
      }
    };
    check("carryOnAllowanceKg", (n) => n >= 0, "Enter the carry-on weight in kg (0 or more)");
    check("checkedBaggageAllowanceKg", (n) => n >= 0, "Enter the checked bag weight in kg (0 or more)");
    check("pricePerExtraBag", (n) => n > 0, "Enter a price greater than 0");
    check("maxExtraBagsPerPassenger", (n) => Number.isInteger(n) && n >= 0, "Enter a whole number of bags (0 or more)");
  });
type Values = z.infer<typeof schema>;

const FIELDS = ["carryOnAllowanceKg", "checkedBaggageAllowanceKg", "pricePerExtraBag", "maxExtraBagsPerPassenger"] as const;

/** FLT-08: extra-bag price and the maximum extra bags per passenger. */
export function BaggagePolicyForm({ airlineId, initial }: { airlineId: string; initial: BaggagePolicy | null }) {
  const queryClient = useQueryClient();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    defaultValues: {
      carryOnAllowanceKg: initial ? String(initial.carryOnAllowanceKg) : "",
      checkedBaggageAllowanceKg: initial ? String(initial.checkedBaggageAllowanceKg) : "",
      pricePerExtraBag: initial ? String(initial.pricePerExtraBag) : "",
      maxExtraBagsPerPassenger: initial ? String(initial.maxExtraBagsPerPassenger) : "",
    },
  });
  const { errors, isSubmitting } = form.formState;

  const onSubmit = form.handleSubmit(async (v) => {
    setFormError(null);
    try {
      await saveBaggagePolicy(airlineId, {
        carryOnAllowanceKg: Number(v.carryOnAllowanceKg),
        checkedBaggageAllowanceKg: Number(v.checkedBaggageAllowanceKg),
        pricePerExtraBag: Number(v.pricePerExtraBag),
        maxExtraBagsPerPassenger: Number(v.maxExtraBagsPerPassenger),
      });
      toast.success("Baggage policy saved");
      await queryClient.invalidateQueries({ queryKey: ["airline-moderator", "baggage-policy", airlineId] });
    } catch (error) {
      setFormError(applyApiErrors(error, form.setError, FIELDS));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex max-w-prose flex-col gap-5 rounded-card bg-surface p-6">
      <h2 className="text-title font-semibold text-ink">Baggage policy</h2>
      <FormAlert>{formError}</FormAlert>

      <FormField id="carryOnAllowanceKg" label="Carry-on allowance (kg)" required error={errors.carryOnAllowanceKg?.message}>
        <Input type="number" inputMode="decimal" min={0} step="0.1" {...form.register("carryOnAllowanceKg")} />
      </FormField>

      <FormField
        id="checkedBaggageAllowanceKg"
        label="Checked bag weight limit (kg)"
        required
        hint="Extra bags use this same maximum weight as the cabin allowance."
        error={errors.checkedBaggageAllowanceKg?.message}
      >
        <Input type="number" inputMode="decimal" min={0} step="0.1" {...form.register("checkedBaggageAllowanceKg")} />
      </FormField>

      <FormField
        id="pricePerExtraBag"
        label={`Price per extra bag (${PLATFORM_CURRENCY})`}
        required
        error={errors.pricePerExtraBag?.message}
      >
        <Input type="number" inputMode="decimal" min={0.01} step="0.01" {...form.register("pricePerExtraBag")} />
      </FormField>

      <FormField
        id="maxExtraBagsPerPassenger"
        label="Maximum extra bags per passenger"
        required
        error={errors.maxExtraBagsPerPassenger?.message}
      >
        <Input type="number" inputMode="numeric" min={0} step="1" {...form.register("maxExtraBagsPerPassenger")} />
      </FormField>

      <div>
        <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save baggage policy"}
        </Button>
      </div>
    </form>
  );
}