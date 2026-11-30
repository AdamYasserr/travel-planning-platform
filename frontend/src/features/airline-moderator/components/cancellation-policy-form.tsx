"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { FormAlert, FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { applyApiErrors } from "@/lib/forms";

import { saveCancellationPolicy } from "../api";
import { previewRefund } from "../refund-preview";
import type { CancellationPolicy } from "../types";

const schema = z
  .object({
    tiers: z.array(z.object({ daysBeforeDeparture: z.string(), refundPercentage: z.string() })),
    description: z.string().max(500, "Keep the description under 500 characters"),
  })
  .superRefine((v, ctx) => {
    const seen = new Set<number>();
    v.tiers.forEach((tier, index) => {
      const days = Number(tier.daysBeforeDeparture);
      const daysPath = ["tiers", index, "daysBeforeDeparture"];
      if (tier.daysBeforeDeparture.trim() === "" || !Number.isInteger(days) || days < 0) {
        ctx.addIssue({ code: "custom", path: daysPath, message: "Enter a whole number of days (0 or more)" });
      } else if (seen.has(days)) {
        ctx.addIssue({ code: "custom", path: daysPath, message: "Another tier already uses this number of days" });
      } else {
        seen.add(days);
      }
      const percent = Number(tier.refundPercentage);
      if (tier.refundPercentage.trim() === "" || !Number.isFinite(percent) || percent < 0 || percent > 100) {
        ctx.addIssue({ code: "custom", path: ["tiers", index, "refundPercentage"], message: "Enter a percentage from 0 to 100" });
      }
    });
  });
type Values = z.infer<typeof schema>;

/** FLT-09: refund tiers by days before departure, with a preview of which tier applies. */
export function CancellationPolicyForm({ airlineId, initial }: { airlineId: string; initial: CancellationPolicy | null }) {
  const queryClient = useQueryClient();
  const [formError, setFormError] = useState<string | null>(null);
  const [previewDays, setPreviewDays] = useState("7");

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues: {
      tiers: [...(initial?.tiers ?? [])]
        .sort((a, b) => b.daysBeforeDeparture - a.daysBeforeDeparture)
        .map((t) => ({ daysBeforeDeparture: String(t.daysBeforeDeparture), refundPercentage: String(t.refundPercentage) })),
      description: initial?.description ?? "",
    },
  });
  const { errors, isSubmitting } = form.formState;
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "tiers" });
  const watched = useWatch({ control: form.control, name: "tiers" });

  const validTiers = (watched ?? [])
    .filter((t) => t.daysBeforeDeparture.trim() !== "" && t.refundPercentage.trim() !== "")
    .map((t) => ({ daysBeforeDeparture: Number(t.daysBeforeDeparture), refundPercentage: Number(t.refundPercentage) }))
    .filter((t) => Number.isInteger(t.daysBeforeDeparture) && t.daysBeforeDeparture >= 0 && t.refundPercentage >= 0 && t.refundPercentage <= 100);
  const preview = previewDays.trim() !== "" && Number(previewDays) >= 0 ? previewRefund(validTiers, Number(previewDays)) : null;

  const onSubmit = form.handleSubmit(async (v) => {
    setFormError(null);
    const description = v.description.trim();
    try {
      await saveCancellationPolicy(airlineId, {
        tiers: v.tiers.map((t) => ({ daysBeforeDeparture: Number(t.daysBeforeDeparture), refundPercentage: Number(t.refundPercentage) })),
        ...(description ? { description } : {}),
      });
      toast.success("Cancellation policy saved");
      await queryClient.invalidateQueries({ queryKey: ["airline-moderator", "cancellation-policy", airlineId] });
    } catch (error) {
      setFormError(applyApiErrors(error, form.setError, ["description"]));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex max-w-prose flex-col gap-5 rounded-card bg-surface p-6">
      <h2 className="text-title font-semibold text-ink">Cancellation policy</h2>
      <p className="text-body text-ink-muted">
        The refund depends on how many days before departure a passenger cancels. The tier with the highest day count that is not above the days left applies. With no matching tier the refund is 0%.
      </p>
      <FormAlert>{formError}</FormAlert>

      {fields.length === 0 ? (
        <FormAlert tone="info">No tiers yet. Without tiers, cancellations get no refund. Add a tier to offer one.</FormAlert>
      ) : null}

      <ul className="flex flex-col gap-4">
        {fields.map((field, index) => (
          <li key={field.id} className="flex flex-wrap items-start gap-3 rounded-field bg-page p-4">
            <FormField
              id={`tier-days-${index}`}
              label="Days before departure"
              className="min-w-40 flex-1"
              error={errors.tiers?.[index]?.daysBeforeDeparture?.message}
            >
              <Input type="number" inputMode="numeric" min={0} step="1" {...form.register(`tiers.${index}.daysBeforeDeparture`)} />
            </FormField>
            <FormField
              id={`tier-refund-${index}`}
              label="Refund (%)"
              className="min-w-40 flex-1"
              error={errors.tiers?.[index]?.refundPercentage?.message}
            >
              <Input type="number" inputMode="decimal" min={0} max={100} step="1" {...form.register(`tiers.${index}.refundPercentage`)} />
            </FormField>
            <Button type="button" variant="outline" className="mt-7" onClick={() => remove(index)} aria-label={`Remove tier ${index + 1}`}>
              Remove
            </Button>
          </li>
        ))}
      </ul>

      <div>
        <Button type="button" variant="secondary" onClick={() => append({ daysBeforeDeparture: "", refundPercentage: "" })}>
          Add tier
        </Button>
      </div>

      <div className="flex flex-col gap-2 rounded-field bg-tint-sage p-4">
        <FormField id="preview-days" label="Preview: passenger cancels this many days before departure">
          <Input type="number" inputMode="numeric" min={0} step="1" value={previewDays} onChange={(e) => setPreviewDays(e.target.value)} />
        </FormField>
        <p className="tabular text-body text-ink" aria-live="polite">
          {preview
            ? preview.tier
              ? `${preview.percentage}% refund (tier: ${preview.tier.daysBeforeDeparture} days or more).`
              : "0% refund. No tier applies."
            : "Enter a number of days to preview."}
        </p>
      </div>

      <FormField id="description" label="Description (optional)" error={errors.description?.message}>
        <Input autoComplete="off" {...form.register("description")} />
      </FormField>

      <div>
        <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save cancellation policy"}
        </Button>
      </div>
    </form>
  );
}