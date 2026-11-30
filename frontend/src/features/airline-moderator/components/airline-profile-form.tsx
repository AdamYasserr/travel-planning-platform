"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { FormAlert, FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { applyApiErrors } from "@/lib/forms";

import { updateAirline } from "../api";
import type { Airline } from "../types";
import { AIRLINE_FIELDS, AIRLINE_MESSAGE_TO_FIELD, airlineSchema, type AirlineValues } from "./airline-fields";

/** FLT-01: the moderator edits their own airline's name and code. */
export function AirlineProfileForm({ airline }: { airline: Airline }) {
  const queryClient = useQueryClient();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<AirlineValues>({
    resolver: zodResolver(airlineSchema),
    mode: "onBlur",
    defaultValues: { name: airline.name, code: airline.code },
  });
  const { errors, isSubmitting } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      await updateAirline(airline._id, { name: values.name.trim(), code: values.code.trim().toUpperCase() });
      toast.success("Airline profile saved");
      await queryClient.invalidateQueries({ queryKey: ["airline-moderator", "airline", airline._id] });
    } catch (error) {
      setFormError(applyApiErrors(error, form.setError, AIRLINE_FIELDS, AIRLINE_MESSAGE_TO_FIELD));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex max-w-prose flex-col gap-5 rounded-card bg-surface p-6">
      <h2 className="text-title font-semibold text-ink">Airline profile</h2>
      <FormAlert>{formError}</FormAlert>

      <FormField id="name" label="Airline name" required error={errors.name?.message}>
        <Input autoComplete="off" {...form.register("name")} />
      </FormField>

      <FormField
        id="code"
        label="Airline code"
        required
        hint="2 or 3 characters, for example MS. The code must be unique."
        error={errors.code?.message}
      >
        <Input autoComplete="off" maxLength={3} className="uppercase" {...form.register("code")} />
      </FormField>

      {/* TODO(P6 dependency): the logo upload (1 image, JPG/PNG, 5 MB) goes here once ImageUploader is merged. */}
      <p className="text-caption text-ink-muted">Logo upload is coming soon.</p>

      <div>
        <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save profile"}
        </Button>
      </div>
    </form>
  );
}