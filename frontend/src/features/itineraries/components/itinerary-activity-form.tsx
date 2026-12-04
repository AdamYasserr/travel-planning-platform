"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { FormAlert, FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { applyApiErrors } from "@/lib/forms";

import { itinerariesApi } from "../api";
import {
  itineraryActivitySchema,
  type ItineraryActivityFormValues,
} from "../schemas";

interface ItineraryActivityFormProps {
  itineraryId: string;
  dayId: string;
}

export function ItineraryActivityForm({
  itineraryId,
  dayId,
}: ItineraryActivityFormProps) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<ItineraryActivityFormValues>({
    resolver: zodResolver(itineraryActivitySchema),
    defaultValues: {
      name: "",
      description: "",
      time: "",
      cost: "",
    },
    mode: "onBlur",
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);

    const activity = {
      name: values.name,
      description: values.description,
      ...(values.time ? { time: values.time } : {}),
      ...(values.cost !== "" ? { cost: Number(values.cost) } : {}),
    };

    try {
      await itinerariesApi.addActivity(itineraryId, dayId, activity);
      form.reset();
      router.refresh();
    } catch (error) {
      setFormError(
        applyApiErrors(error, form.setError, [
          "name",
          "description",
          "time",
          "cost",
        ]),
      );
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="mt-4 flex flex-col gap-4">
      <h4 className="text-body font-semibold text-ink">Add an activity</h4>
      <FormAlert>{formError}</FormAlert>

      <FormField
        id={`activity-name-${dayId}`}
        label="Activity name"
        error={form.formState.errors.name?.message}
        required
      >
        <Input
          placeholder="For example, visit the museum"
          {...form.register("name")}
        />
      </FormField>

      <FormField
        id={`activity-description-${dayId}`}
        label="Description"
        error={form.formState.errors.description?.message}
        required
      >
        <Textarea
          rows={3}
          placeholder="Add a few details"
          {...form.register("description")}
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id={`activity-time-${dayId}`}
          label="Time"
          error={form.formState.errors.time?.message}
          hint="Optional"
        >
          <Input type="time" {...form.register("time")} />
        </FormField>

        <FormField
          id={`activity-cost-${dayId}`}
          label="Cost"
          error={form.formState.errors.cost?.message}
          hint="Optional; use the itinerary’s currency."
        >
          <Input
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            {...form.register("cost")}
          />
        </FormField>
      </div>

      <Button type="submit" disabled={form.formState.isSubmitting}>
        {form.formState.isSubmitting ? "Adding…" : "Add activity"}
      </Button>
    </form>
  );
}