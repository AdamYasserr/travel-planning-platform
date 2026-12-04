"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";

import { FormAlert, FormField } from "@/components/shared/form-field";
import { CitySelect } from "@/components/shared/reference-selects";
import { OptionSelect } from "@/components/shared/option-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { referenceApi } from "@/lib/api/reference";
import { applyApiErrors } from "@/lib/forms";

import { itinerariesApi } from "../api";
import {
  transportCostSchema,
  type TransportCostFormValues,
} from "../schemas";
import type { ItineraryDay } from "../types";

export function TransportCostForm({
  itineraryId,
  days,
  defaultCurrency,
}: {
  itineraryId: string;
  days: ItineraryDay[];
  defaultCurrency: string;
}) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);

  const currencies = useQuery({
    queryKey: ["reference", "currencies"],
    queryFn: referenceApi.currencies,
    staleTime: Infinity,
  });

  const form = useForm<TransportCostFormValues>({
    resolver: zodResolver(transportCostSchema),
    mode: "onBlur",
    defaultValues: {
      mode: "",
      fromCityId: "",
      toCityId: "",
      amount: "",
      currency: defaultCurrency,
      dayId: days[0]?._id ?? "",
    },
  });

  const { errors, isSubmitting } = form.formState;
  const currencyOptions = [...(currencies.data ?? [])].sort();
  const dayOptions = days.map((day) => ({
    value: day._id,
    label: `Day ${day.dayNumber} · ${day.cityId}`,
  }));

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);

    try {
      await itinerariesApi.addTransportCost(itineraryId, {
        mode: values.mode,
        fromCityId: values.fromCityId,
        toCityId: values.toCityId,
        amount: Number(values.amount),
        currency: values.currency,
        dayId: values.dayId,
      });

      form.reset({
        mode: "",
        fromCityId: "",
        toCityId: "",
        amount: "",
        currency: defaultCurrency,
        dayId: days[0]?._id ?? "",
      });
      router.refresh();
    } catch (error) {
      setFormError(
        applyApiErrors(error, form.setError, [
          "mode",
          "fromCityId",
          "toCityId",
          "amount",
          "currency",
          "dayId",
        ]),
      );
    }
  });

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="mt-4 flex flex-col gap-4 rounded-field bg-page p-4"
    >
      <h3 className="font-semibold text-ink">Add intercity transport cost</h3>

      <FormAlert>{formError}</FormAlert>

      <FormField
        id="transport-mode"
        label="Transport mode"
        error={errors.mode?.message}
        required
      >
        <Input
          placeholder="For example, train or bus"
          {...form.register("mode")}
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          control={form.control}
          name="fromCityId"
          render={({ field }) => (
            <FormField
              id="transport-from-city"
              label="From city"
              error={errors.fromCityId?.message}
              required
            >
              <CitySelect
                value={field.value || null}
                onChange={(value) => field.onChange(value ?? "")}
              />
            </FormField>
          )}
        />

        <Controller
          control={form.control}
          name="toCityId"
          render={({ field }) => (
            <FormField
              id="transport-to-city"
              label="To city"
              error={errors.toCityId?.message}
              required
            >
              <CitySelect
                value={field.value || null}
                onChange={(value) => field.onChange(value ?? "")}
              />
            </FormField>
          )}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <FormField
          id="transport-amount"
          label="Cost"
          error={errors.amount?.message}
          required
        >
          <Input
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            {...form.register("amount")}
          />
        </FormField>

        <Controller
          control={form.control}
          name="currency"
          render={({ field }) => (
            <FormField
              id="transport-currency"
              label="Currency"
              error={errors.currency?.message}
              required
            >
              <OptionSelect
                value={field.value}
                onValueChange={field.onChange}
                options={currencyOptions}
                disabled={currencies.isPending || currencyOptions.length === 0}
                placeholder="Choose a currency"
              />
            </FormField>
          )}
        />

        <Controller
          control={form.control}
          name="dayId"
          render={({ field }) => (
            <FormField
              id="transport-day"
              label="Travel day"
              error={errors.dayId?.message}
              required
            >
              <OptionSelect
                value={field.value}
                onValueChange={field.onChange}
                options={dayOptions}
                disabled={dayOptions.length === 0}
                placeholder="Choose a day"
              />
            </FormField>
          )}
        />
      </div>

      <Button
        type="submit"
        disabled={isSubmitting || currencies.isPending || days.length === 0}
      >
        {isSubmitting ? "Adding…" : "Add transport cost"}
      </Button>
    </form>
  );
}