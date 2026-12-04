"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { CitySelect } from "@/components/shared/reference-selects";
import { FormAlert, FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { applyApiErrors } from "@/lib/forms";

import { itinerariesApi } from "../api";
import {
  itineraryDaySchema,
  type ItineraryDayFormValues,
} from "../schemas";

interface AddItineraryDayFormProps {
  itineraryId: string;
  dayCount: number;
}

export function AddItineraryDayForm({
  itineraryId,
  dayCount,
}: AddItineraryDayFormProps) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<ItineraryDayFormValues>({
    resolver: zodResolver(itineraryDaySchema),
    defaultValues: {
      cityId: "",
      notes: "",
    },
    mode: "onBlur",
  });

  if (dayCount >= 60) {
    return (
      <section className="rounded-card bg-warning-tint p-5">
        <p className="text-body text-warning-ink">
          This itinerary has reached the 60-day limit. You can’t add another day.
        </p>
        <Button type="button" className="mt-4" disabled>
          Add day
        </Button>
      </section>
    );
  }

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);

    try {
      await itinerariesApi.addDay(itineraryId, values);
      form.reset();
      router.refresh();
    } catch (error) {
      setFormError(
        applyApiErrors(error, form.setError, ["cityId", "notes"]),
      );
    }
  });

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-5 rounded-card bg-surface p-5"
    >
      <h2 className="text-title font-semibold text-ink">Add a day</h2>
      <FormAlert>{formError}</FormAlert>

      <Controller
        control={form.control}
        name="cityId"
        render={({ field, fieldState }) => (
          <FormField
            id="cityId"
            label="City"
            error={fieldState.error?.message}
            required
          >
            <CitySelect
              value={field.value || null}
              onChange={(cityId) => field.onChange(cityId ?? "")}
            />
          </FormField>
        )}
      />

      <FormField
        id="notes"
        label="Notes"
        error={form.formState.errors.notes?.message}
        hint="Add any notes you want to remember for this day."
      >
        <Textarea
          rows={3}
          placeholder="What would you like to do?"
          {...form.register("notes")}
        />
      </FormField>

      <Button type="submit" disabled={form.formState.isSubmitting}>
        {form.formState.isSubmitting ? "Adding…" : "Add day"}
      </Button>
    </form>
  );
}