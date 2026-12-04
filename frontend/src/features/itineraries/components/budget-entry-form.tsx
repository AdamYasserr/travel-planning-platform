"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";

import { FormAlert, FormField } from "@/components/shared/form-field";
import { OptionSelect, type Option } from "@/components/shared/option-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { referenceApi } from "@/lib/api/reference";
import { applyApiErrors } from "@/lib/forms";

import { itinerariesApi } from "../api";
import {
  budgetEntrySchema,
  type BudgetEntryFormValues,
} from "../schemas";

const categoryOptions: Option[] = [
  { value: "food", label: "Food" },
  { value: "accommodation", label: "Accommodation" },
  { value: "in_city_transport", label: "In-city transport" },
  { value: "activities", label: "Activities" },
];

export function BudgetEntryForm({
  itineraryId,
  dayId,
  defaultCurrency,
}: {
  itineraryId: string;
  dayId: string;
  defaultCurrency: string;
}) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);

  const currencies = useQuery({
    queryKey: ["reference", "currencies"],
    queryFn: referenceApi.currencies,
    staleTime: Infinity,
  });

  const form = useForm<BudgetEntryFormValues>({
    resolver: zodResolver(budgetEntrySchema),
    mode: "onBlur",
    defaultValues: {
      description: "",
      category: "food",
      amount: "",
      currency: defaultCurrency,
    },
  });

  const { errors, isSubmitting } = form.formState;
  const currencyOptions = [...(currencies.data ?? [])].sort();

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);

    try {
      await itinerariesApi.addBudgetEntry(itineraryId, dayId, {
        description: values.description,
        category: values.category,
        amount: Number(values.amount),
        currency: values.currency,
      });

      form.reset({
        description: "",
        category: "food",
        amount: "",
        currency: defaultCurrency,
      });
      router.refresh();
    } catch (error) {
      setFormError(
        applyApiErrors(error, form.setError, [
          "description",
          "category",
          "amount",
          "currency",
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
      <h4 className="font-semibold text-ink">Add a budget entry</h4>

      <FormAlert>{formError}</FormAlert>

      <FormField
        id={`budget-description-${dayId}`}
        label="Description"
        error={errors.description?.message}
        required
      >
        <Input
          placeholder="For example, lunch"
          {...form.register("description")}
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-3">
        <Controller
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormField
              id={`budget-category-${dayId}`}
              label="Category"
              error={errors.category?.message}
              required
            >
              <OptionSelect
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                options={categoryOptions}
                placeholder="Choose a category"
              />
            </FormField>
          )}
        />

        <FormField
          id={`budget-amount-${dayId}`}
          label="Amount"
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
              id={`budget-currency-${dayId}`}
              label="Currency"
              error={errors.currency?.message}
              hint={
                currencies.error
                  ? "Could not load currencies. Try again later."
                  : undefined
              }
              required
            >
              <OptionSelect
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                options={currencyOptions}
                disabled={currencies.isPending || currencyOptions.length === 0}
                placeholder="Choose a currency"
              />
            </FormField>
          )}
        />
      </div>

      <Button type="submit" disabled={isSubmitting || currencies.isPending}>
        {isSubmitting ? "Adding…" : "Add budget entry"}
      </Button>
    </form>
  );
}