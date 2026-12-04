"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Trash2 } from "lucide-react";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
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
import type { ItineraryActivity } from "../types";

interface ItineraryActivityItemProps {
  activity: ItineraryActivity;
}

function activityPayload(values: ItineraryActivityFormValues) {
  return {
    name: values.name,
    description: values.description,
    ...(values.time ? { time: values.time } : {}),
    ...(values.cost !== "" ? { cost: Number(values.cost) } : {}),
  };
}

export function ItineraryActivityItem({
  activity,
}: ItineraryActivityItemProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<ItineraryActivityFormValues>({
    resolver: zodResolver(itineraryActivitySchema),
    defaultValues: {
      name: activity.name,
      description: activity.description,
      time: activity.time ?? "",
      cost: activity.cost === undefined ? "" : String(activity.cost),
    },
    mode: "onBlur",
  });

  async function saveActivity(values: ItineraryActivityFormValues) {
    setFormError(null);

    try {
      await itinerariesApi.updateActivity(
        activity._id,
        activityPayload(values),
      );
      setIsEditing(false);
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
  }

  async function deleteActivity() {
    await itinerariesApi.deleteActivity(activity._id);
    router.refresh();
  }

  if (isEditing) {
    return (
      <form
        onSubmit={form.handleSubmit(saveActivity)}
        noValidate
        className="flex flex-col gap-4 rounded-field bg-page p-4"
      >
        <FormAlert>{formError}</FormAlert>

        <FormField
          id={`activity-name-${activity._id}`}
          label="Activity name"
          error={form.formState.errors.name?.message}
          required
        >
          <Input {...form.register("name")} />
        </FormField>

        <FormField
          id={`activity-description-${activity._id}`}
          label="Description"
          error={form.formState.errors.description?.message}
          required
        >
          <Textarea rows={3} {...form.register("description")} />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id={`activity-time-${activity._id}`}
            label="Time"
            error={form.formState.errors.time?.message}
            hint="Optional"
          >
            <Input type="time" {...form.register("time")} />
          </FormField>

          <FormField
            id={`activity-cost-${activity._id}`}
            label="Cost"
            error={form.formState.errors.cost?.message}
            hint="Optional"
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

        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Saving…" : "Save activity"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              form.reset();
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

  return (
    <div className="flex items-start justify-between gap-3 rounded-field bg-page p-4">
      <div>
        <p className="font-semibold text-ink">
          {activity.time ? `${activity.time} · ` : ""}
          {activity.name}
        </p>
        <p className="mt-1 text-body text-ink-muted">
          {activity.description}
        </p>
      </div>

      <div className="flex gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Edit ${activity.name}`}
          onClick={() => setIsEditing(true)}
        >
          <Pencil aria-hidden />
        </Button>

        <ConfirmDialog
          title={`Delete ${activity.name}?`}
          description="This activity will be removed from the day."
          confirmLabel="Delete activity"
          cancelLabel="Keep activity"
          onConfirm={deleteActivity}
          trigger={
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Delete ${activity.name}`}
            >
              <Trash2 aria-hidden />
            </Button>
          }
        />
      </div>
    </div>
  );
}