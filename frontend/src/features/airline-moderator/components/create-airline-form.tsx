"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { FormAlert, FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { applyApiErrors } from "@/lib/forms";

import { createAirline } from "../api";
import { AIRLINE_FIELDS, AIRLINE_MESSAGE_TO_FIELD, airlineSchema, type AirlineValues } from "./airline-fields";

/** FLT-01: an administrator creates an airline. */
export function CreateAirlineForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<AirlineValues>({
    resolver: zodResolver(airlineSchema),
    mode: "onBlur",
    defaultValues: { name: "", code: "" },
  });
  const { errors, isSubmitting } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      const created = await createAirline({ name: values.name.trim(), code: values.code.trim().toUpperCase() });
      toast.success(`Airline ${created.name} created`);
      router.push("/admin/providers");
    } catch (error) {
      setFormError(applyApiErrors(error, form.setError, AIRLINE_FIELDS, AIRLINE_MESSAGE_TO_FIELD));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex max-w-prose flex-col gap-5 rounded-card bg-surface p-6">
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

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting ? "Creating…" : "Create airline"}
        </Button>
        <Button asChild variant="secondary">
          <Link href="/admin/providers">Cancel</Link>
        </Button>
      </div>
    </form>
  );
}