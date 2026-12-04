"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { CountrySelect } from "@/components/shared/reference-selects";
import { FormAlert, FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { referenceApi } from "@/lib/api/reference";
import { applyApiErrors } from "@/lib/forms";

import { itinerariesApi } from "../api";
import { itinerarySchema, type ItineraryFormValues } from "../schemas";
import type { ItineraryDetail } from "../types";

export function EditItineraryForm({
  itinerary,
}: {
  itinerary: ItineraryDetail;
}) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);

  const countries = useQuery({
    queryKey: ["reference", "countries", "all"],
    queryFn: async () => (await referenceApi.countries(undefined, 100)).items,
    staleTime: Infinity,
  });

  const form = useForm<ItineraryFormValues>({
    resolver: zodResolver(itinerarySchema),
    mode: "onBlur",
    defaultValues: {
      title: itinerary.title,
      countryIds: itinerary.countryIds,
      startDate: itinerary.startDate.slice(0, 10),
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);

    try {
      await itinerariesApi.update(itinerary._id, values);
      router.refresh();
    } catch (error) {
      setFormError(
        applyApiErrors(error, form.setError, [
          "title",
          "countryIds",
          "startDate",
        ]),
      );
    }
  });

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-5 rounded-card bg-surface p-5"
    >
      <h2 className="text-title font-semibold text-ink">Edit itinerary</h2>

      <FormAlert>{formError}</FormAlert>

      <FormField
        id="edit-itinerary-title"
        label="Itinerary title"
        error={form.formState.errors.title?.message}
        required
      >
        <Input
          maxLength={100}
          {...form.register("title")}
        />
      </FormField>

      <Controller
        control={form.control}
        name="countryIds"
        render={({ field, fieldState }) => (
          <div className="flex flex-col gap-3">
            <FormField
              id="edit-itinerary-countries"
              label="Countries"
              error={fieldState.error?.message}
              hint="Choose one or more countries."
              required
            >
              <CountrySelect
                value={null}
                onChange={(code) => {
                  if (!code || field.value.includes(code)) return;
                  field.onChange([...field.value, code]);
                }}
              />
            </FormField>

            {field.value.length > 0 ? (
              <ul
                className="flex flex-wrap gap-2"
                aria-label="Selected countries"
              >
                {field.value.map((code) => {
                  const countryName =
                    countries.data?.find((country) => country.code === code)
                      ?.name ?? code;

                  return (
                    <li
                      key={code}
                      className="flex min-h-touch items-center gap-2 rounded-pill bg-tint-sand px-3"
                    >
                      <span className="text-caption text-ink">
                        {countryName}
                      </span>
                      <button
                        type="button"
                        className="min-h-touch font-semibold text-action"
                        aria-label={`Remove ${countryName}`}
                        onClick={() => {
                          field.onChange(
                            field.value.filter((item) => item !== code),
                          );
                        }}
                      >
                        Remove
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        )}
      />

      <FormField
        id="edit-itinerary-start-date"
        label="Start date"
        error={form.formState.errors.startDate?.message}
        required
      >
        <Input type="date" {...form.register("startDate")} />
      </FormField>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Saving…" : "Save itinerary"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            form.reset({
              title: itinerary.title,
              countryIds: itinerary.countryIds,
              startDate: itinerary.startDate.slice(0, 10),
            });
            setFormError(null);
          }}
        >
          Reset
        </Button>
      </div>
    </form>
  );
}