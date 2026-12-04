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

interface EditItineraryDayFormProps {
  itineraryId: string;
  dayId: string;
  cityId: string;
  notes: string;
}

export function EditItineraryDayForm({
  itineraryId,
  dayId,
  cityId,
  notes,
}: EditItineraryDayFormProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<ItineraryDayFormValues>({
    resolver: zodResolver(itineraryDaySchema),
    defaultValues: { cityId, notes },
    mode: "onBlur",
  });

  if (!isEditing) {
    return (
      <Button
        type="button"
        variant="secondary"
        className="mt-3"
        onClick={() => setIsEditing(true)}
      >
        Edit day
      </Button>
    );
  }

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);

    try {
      await itinerariesApi.updateDay(itineraryId, dayId, values);
      setIsEditing(false);
      router.refresh();
    } catch (error) {
      setFormError(
        applyApiErrors(error, form.setError, ["cityId", "notes"]),
      );
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="mt-4 flex flex-col gap-4">
      <FormAlert>{formError}</FormAlert>

      <Controller
        control={form.control}
        name="cityId"
        render={({ field, fieldState }) => (
          <FormField
            id={`city-${dayId}`}
            label="City"
            error={fieldState.error?.message}
            required
          >
            <CitySelect
              value={field.value || null}
              valueLabel={cityId}
              onChange={(nextCityId) => field.onChange(nextCityId ?? "")}
            />
          </FormField>
        )}
      />

      <FormField
        id={`notes-${dayId}`}
        label="Notes"
        error={form.formState.errors.notes?.message}
      >
        <Textarea rows={3} {...form.register("notes")} />
      </FormField>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Saving…" : "Save day"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            form.reset({ cityId, notes });
            setFormError(null);
            setIsEditing(false);
          }}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}