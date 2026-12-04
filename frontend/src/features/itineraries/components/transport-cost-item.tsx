"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Trash2 } from "lucide-react";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { FormAlert, FormField } from "@/components/shared/form-field";
import { CitySelect } from "@/components/shared/reference-selects";
import { OptionSelect, type Option } from "@/components/shared/option-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { errorMessage } from "@/lib/api/errors";
import { referenceApi } from "@/lib/api/reference";
import { applyApiErrors } from "@/lib/forms";
import { useQuery } from "@tanstack/react-query";

import { itinerariesApi } from "../api";
import {
  transportCostSchema,
  type TransportCostFormValues,
} from "../schemas";
import type { ItineraryDay, TransportCost } from "../types";

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
  }).format(amount);
}

export function TransportCostItem({
  cost,
  days,
}: {
  cost: TransportCost;
  days: ItineraryDay[];
}) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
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
      mode: cost.mode,
      fromCityId: cost.fromCityId,
      toCityId: cost.toCityId,
      amount: String(cost.amount),
      currency: cost.currency,
      dayId: cost.dayId,
    },
  });

  const { errors, isSubmitting } = form.formState;
  const currencyOptions = [
    ...new Set([...(currencies.data ?? []), cost.currency]),
  ].sort();
  const dayOptions: Option[] = days.map((day) => ({
    value: day._id,
    label: `Day ${day.dayNumber} · ${day.cityId}`,
  }));

  async function saveCost(values: TransportCostFormValues) {
    setFormError(null);

    try {
      await itinerariesApi.updateTransportCost(cost._id, {
        mode: values.mode,
        fromCityId: values.fromCityId,
        toCityId: values.toCityId,
        amount: Number(values.amount),
        currency: values.currency,
        dayId: values.dayId,
      });
      setIsEditing(false);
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
  }

  async function deleteCost() {
    try {
      await itinerariesApi.deleteTransportCost(cost._id);
      router.refresh();
    } catch (error) {
      setFormError(errorMessage(error));
    }
  }

  if (isEditing) {
    return (
      <li className="rounded-field bg-page p-4">
        <form
          onSubmit={form.handleSubmit(saveCost)}
          noValidate
          className="flex flex-col gap-4"
        >
          <FormAlert>{formError}</FormAlert>

          <FormField
            id={`transport-mode-${cost._id}`}
            label="Transport mode"
            error={errors.mode?.message}
            required
          >
            <Input {...form.register("mode")} />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <Controller
              control={form.control}
              name="fromCityId"
              render={({ field }) => (
                <FormField
                  id={`transport-from-${cost._id}`}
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
                  id={`transport-to-${cost._id}`}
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
              id={`transport-amount-${cost._id}`}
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
                  id={`transport-currency-${cost._id}`}
                  label="Currency"
                  error={errors.currency?.message}
                  required
                >
                  <OptionSelect
                    value={field.value}
                    onValueChange={field.onChange}
                    options={currencyOptions}
                    disabled={currencies.isPending}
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
                  id={`transport-day-${cost._id}`}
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

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : "Save cost"}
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
      </li>
    );
  }

  return (
    <li className="flex items-start justify-between gap-3 rounded-field bg-page p-4">
      <div>
        <p className="font-semibold text-ink">
          {cost.fromCityId} → {cost.toCityId}
        </p>
        <p className="text-caption text-ink-muted">
          {cost.mode} · Day {days.find((day) => day._id === cost.dayId)?.dayNumber ?? "—"}
        </p>
        <p className="mt-1 text-caption text-ink-muted">
          Entered: {formatMoney(cost.amount, cost.currency)}
        </p>
        {formError ? (
          <p role="alert" className="mt-2 text-caption text-warning-ink">
            {formError}
          </p>
        ) : null}
      </div>

      <div className="flex items-start gap-2">
        <p className="whitespace-nowrap font-semibold text-ink">
          {formatMoney(cost.displayAmount, cost.displayCurrency)}
        </p>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Edit ${cost.mode} cost`}
          onClick={() => {
            setFormError(null);
            setIsEditing(true);
          }}
        >
          <Pencil aria-hidden />
        </Button>

        <ConfirmDialog
          title={`Delete ${cost.mode} cost?`}
          description="This transport cost will be removed from the itinerary."
          confirmLabel="Delete cost"
          cancelLabel="Keep cost"
          onConfirm={deleteCost}
          trigger={
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Delete ${cost.mode} cost`}
            >
              <Trash2 aria-hidden />
            </Button>
          }
        />
      </div>
    </li>
  );
}