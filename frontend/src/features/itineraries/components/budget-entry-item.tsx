"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Trash2 } from "lucide-react";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { FormAlert, FormField } from "@/components/shared/form-field";
import { OptionSelect, type Option } from "@/components/shared/option-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { referenceApi } from "@/lib/api/reference";
import { errorMessage } from "@/lib/api/errors";
import { applyApiErrors } from "@/lib/forms";

import { itinerariesApi } from "../api";
import {
  budgetEntrySchema,
  type BudgetEntryFormValues,
} from "../schemas";
import type { BudgetEntry } from "../types";

const categoryOptions: Option[] = [
  { value: "food", label: "Food" },
  { value: "accommodation", label: "Accommodation" },
  { value: "in_city_transport", label: "In-city transport" },
  { value: "activities", label: "Activities" },
];

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
  }).format(amount);
}

export function BudgetEntryItem({ entry }: { entry: BudgetEntry }) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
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
      description: entry.description,
      category: entry.category,
      amount: String(entry.amount),
      currency: entry.currency,
    },
  });

  const { errors, isSubmitting } = form.formState;
  const currencyOptions = [
    ...new Set([...(currencies.data ?? []), entry.currency]),
  ].sort();

  async function saveEntry(values: BudgetEntryFormValues) {
    setFormError(null);

    try {
      await itinerariesApi.updateBudgetEntry(entry._id, {
        description: values.description,
        category: values.category,
        amount: Number(values.amount),
        currency: values.currency,
      });
      setIsEditing(false);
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
  }

  async function deleteEntry() {
    try {
      await itinerariesApi.deleteBudgetEntry(entry._id);
      router.refresh();
    } catch (error) {
      setFormError(errorMessage(error));
    }
  }

  if (isEditing) {
    return (
      <form
        onSubmit={form.handleSubmit(saveEntry)}
        noValidate
        className="flex flex-col gap-4 rounded-field bg-page p-4"
      >
        <FormAlert>{formError}</FormAlert>

        <FormField
          id={`budget-description-${entry._id}`}
          label="Description"
          error={errors.description?.message}
          required
        >
          <Input {...form.register("description")} />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-3">
          <Controller
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormField
                id={`budget-category-${entry._id}`}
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
            id={`budget-amount-${entry._id}`}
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
                id={`budget-currency-${entry._id}`}
                label="Currency"
                error={errors.currency?.message}
                required
              >
                <OptionSelect
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  options={currencyOptions}
                  disabled={currencies.isPending}
                  placeholder="Choose a currency"
                />
              </FormField>
            )}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving…" : "Save entry"}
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
    <li className="flex items-start justify-between gap-3 rounded-field bg-page p-3">
      <div>
        <p className="font-medium text-ink">{entry.description}</p>
        <p className="text-caption text-ink-muted">
          {entry.category.replaceAll("_", " ")} · {entry.type}
        </p>
        <p className="mt-1 text-caption text-ink-muted">
          Entered: {formatMoney(entry.amount, entry.currency)}
        </p>
      </div>

      <div className="flex items-start gap-2">
        <p className="whitespace-nowrap font-semibold text-ink">
          {formatMoney(entry.displayAmount, entry.displayCurrency)}
        </p>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Edit ${entry.description}`}
          onClick={() => {
            setFormError(null);
            setIsEditing(true);
          }}
        >
          <Pencil aria-hidden />
        </Button>

        <ConfirmDialog
          title={`Delete ${entry.description}?`}
          description="This budget entry will be removed from the day."
          confirmLabel="Delete entry"
          cancelLabel="Keep entry"
          onConfirm={deleteEntry}
          trigger={
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Delete ${entry.description}`}
            >
              <Trash2 aria-hidden />
            </Button>
          }
        />
      </div>
    </li>
  );
}