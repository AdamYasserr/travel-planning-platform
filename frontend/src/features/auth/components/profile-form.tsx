"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { FormAlert, FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OptionSelect, type Option } from "@/components/shared/option-select";
import { referenceApi, type Country } from "@/lib/api/reference";
import { errorMessage } from "@/lib/api/errors";
import { applyApiErrors } from "@/lib/forms";

import { authApi } from "../api";
import { useAuth } from "../auth-provider";
import { profileSchema, type ProfileValues } from "../schemas";
import type { CurrentUser, UpdateProfileInput } from "../types";

/** Only the fields that changed (the backend rejects an empty update). An empty phone clears it. */
function changedFields(values: ProfileValues, user: CurrentUser): UpdateProfileInput {
  const out: UpdateProfileInput = {};
  if (values.name.trim() !== user.name) out.name = values.name.trim();
  const phone = values.phone.trim();
  if (phone !== (user.phone ?? "")) out.phone = phone === "" ? null : phone;
  if (values.preferredCurrency !== user.preferredCurrency) out.preferredCurrency = values.preferredCurrency;
  return out;
}

/** "EGP · Egypt", "EUR · France, Germany" for each supported code (code only if no country is loaded). */
function supportedCurrencyOptions(codes: string[], countries: Country[]): Option[] {
  return [...codes].sort().map((code) => {
    const names = countries.filter((c) => c.currency === code).map((c) => c.name);
    return { value: code, label: names.length ? `${code} · ${names.join(", ")}` : code };
  });
}

/** ACC-09: name, phone and preferred currency (from the supported-currency list). */
export function ProfileForm({ user }: { user: CurrentUser }) {
  const { setUser } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const currencies = useQuery({ queryKey: ["reference", "currencies"], queryFn: referenceApi.currencies, staleTime: Infinity });

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: { name: user.name, phone: user.phone ?? "", preferredCurrency: user.preferredCurrency },
  });
  const { errors, isSubmitting, isDirty } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    const changes = changedFields(values, user);
    if (Object.keys(changes).length === 0) return;
    try {
      const { user: updated } = await authApi.updateProfile(changes);
      setUser(updated);
      form.reset({ name: updated.name, phone: updated.phone ?? "", preferredCurrency: updated.preferredCurrency });
      toast.success("Profile saved");
    } catch (error) {
      setFormError(
        applyApiErrors(error, form.setError, ["name", "phone", "preferredCurrency"], { preferredCurrency: /currenc/i }),
      );
    }
  });

  const countries = useQuery({
    queryKey: ["reference", "countries", "all"],
    queryFn: async () => (await referenceApi.countries(undefined, 100)).items,
    staleTime: Infinity,
  });
  // Only what the backend accepts: GET /currencies is the distinct currencies of the reference countries.
  const options = supportedCurrencyOptions(currencies.data ?? [], countries.data ?? []);
  const savedUnsupported = currencies.isSuccess && !currencies.data.includes(user.preferredCurrency);

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <FormAlert>{formError}</FormAlert>

      <FormField id="name" label="Full name" error={errors.name?.message}>
        <Input autoComplete="name" {...form.register("name")} />
      </FormField>

      <FormField id="email" label="Email" hint="Your email is your login and cannot be changed here.">
        <Input value={user.email} readOnly disabled />
      </FormField>

      <FormField id="phone" label="Phone (optional)" hint="Include the country code, e.g. +20 100 123 4567." error={errors.phone?.message}>
        <Input type="tel" autoComplete="tel" inputMode="tel" {...form.register("phone")} />
      </FormField>

      <Controller
        control={form.control}
        name="preferredCurrency"
        render={({ field }) => (
          <FormField
            id="preferredCurrency"
            label="Preferred currency"
            hint={
              currencies.error
                ? `Could not load currencies: ${errorMessage(currencies.error)}`
                : savedUnsupported
                  ? `Your saved currency ${user.preferredCurrency} is no longer supported. Choose another one.`
                  : "Trip budgets are converted to this currency. Booking prices stay in the platform currency."
            }
            error={errors.preferredCurrency?.message}
          >
            <OptionSelect
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              options={options}
              disabled={currencies.isPending}
              placeholder="Choose a currency"
            />
          </FormField>
        )}
      />

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={!isDirty || isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save changes"}
        </Button>
        {isDirty ? (
          <Button type="button" variant="ghost" onClick={() => form.reset()} disabled={isSubmitting}>
            Discard changes
          </Button>
        ) : null}
      </div>
    </form>
  );
}
