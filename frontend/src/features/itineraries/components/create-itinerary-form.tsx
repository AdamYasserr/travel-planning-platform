"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { CountrySelect } from "@/components/shared/reference-selects";
import { FormAlert, FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { applyApiErrors } from "@/lib/forms";

import { itinerariesApi } from "../api";
import { itinerarySchema, type ItineraryFormValues } from "../schemas";

export function CreateItineraryForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [countryNames, setCountryNames] = useState<Record<string, string>>({});

  const form = useForm<ItineraryFormValues>({
    resolver: zodResolver(itinerarySchema),
    defaultValues: {
      title: "",
      countryIds: [],
      startDate: "",
    },
    mode: "onBlur",
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);

    try {
      const itinerary = await itinerariesApi.create(values);
      router.push(`/itineraries/${itinerary._id}`);
      router.refresh();
    } catch (error) {
      setFormError(
        applyApiErrors(error, form.setError, ["title", "countryIds", "startDate"]),
      );
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <FormAlert>{formError}</FormAlert>

      <FormField
        id="title"
        label="Itinerary title"
        error={form.formState.errors.title?.message}
        required
      >
        <Input
          maxLength={100}
          placeholder="For example, Cairo and Dubai"
          {...form.register("title")}
        />
      </FormField>

      <Controller
        control={form.control}
        name="countryIds"
        render={({ field, fieldState }) => (
          <div className="flex flex-col gap-3">
            <FormField
              id="countryIds"
              label="Countries"
              error={fieldState.error?.message}
              hint="Choose one or more countries."
              required
            >
              <CountrySelect
                value={null}
                
                onChange={(code, country) => {
                  if (!code || field.value.includes(code)) return;

                  field.onChange([...field.value, code]);
                  setCountryNames((current) => ({
                    ...current,
                    [code]: country?.name ?? code,
                  }));
                }}
              />
            </FormField>

            {field.value.length > 0 ? (
              <ul className="flex flex-wrap gap-2" aria-label="Selected countries">
                {field.value.map((code) => (
                  <li
                    key={code}
                    className="flex min-h-touch items-center gap-2 rounded-pill bg-tint-sand px-3"
                  >
                    <span className="text-caption text-ink">
                      {countryNames[code] ?? code}
                    </span>
                    <button
                      type="button"
                      className="min-h-touch font-semibold text-action"
                      aria-label={`Remove ${countryNames[code] ?? code}`}
                      onClick={() => {
                        field.onChange(field.value.filter((item) => item !== code));
                      }}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        )}
      />

      <FormField
        id="startDate"
        label="Start date"
        error={form.formState.errors.startDate?.message}
        required
      >
        <Input type="date" {...form.register("startDate")} />
      </FormField>

      <Button type="submit" disabled={form.formState.isSubmitting}>
        {form.formState.isSubmitting ? "Creating…" : "Create itinerary"}
      </Button>
    </form>
  );
}