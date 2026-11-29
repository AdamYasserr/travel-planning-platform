"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { FormAlert, FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { applyApiErrors } from "@/lib/forms";

import { authApi } from "../api";
import { useAuth } from "../auth-provider";
import { afterLoginPath } from "../roles";
import { PASSWORD_RULE_TEXT, registerSchema, type RegisterValues } from "../schemas";
import { PasswordInput } from "./password-input";

/** ACC-01. After the account is created the user is signed in with the same details. */
export function RegisterForm({ next }: { next: string | null }) {
  const router = useRouter();
  const { setUser } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: { name: "", email: "", password: "", acceptTerms: false },
  });
  const { errors, isSubmitting } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      await authApi.register(values);
    } catch (error) {
      setFormError(applyApiErrors(error, form.setError, ["name", "email", "password", "acceptTerms"]));
      return;
    }
    try {
      const { user } = await authApi.login({ email: values.email, password: values.password });
      setUser(user);
      router.replace(afterLoginPath(user, next));
      router.refresh();
    } catch {
      router.replace(`/login?reason=registered${next ? `&next=${encodeURIComponent(next)}` : ""}`);
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <FormAlert>{formError}</FormAlert>

      <FormField id="name" label="Full name" error={errors.name?.message}>
        <Input autoComplete="name" {...form.register("name")} />
      </FormField>

      <FormField id="email" label="Email" error={errors.email?.message}>
        <Input type="email" autoComplete="email" inputMode="email" {...form.register("email")} />
      </FormField>

      <FormField id="password" label="Password" hint={PASSWORD_RULE_TEXT} error={errors.password?.message}>
        <PasswordInput autoComplete="new-password" {...form.register("password")} />
      </FormField>

      <div className="flex flex-col gap-2">
        <div className="flex items-start gap-3">
          <Controller
            control={form.control}
            name="acceptTerms"
            render={({ field }) => (
              <Checkbox
                id="acceptTerms"
                className="mt-0.5"
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                onBlur={field.onBlur}
                ref={field.ref}
                aria-invalid={errors.acceptTerms ? true : undefined}
                aria-describedby={errors.acceptTerms ? "acceptTerms-error" : undefined}
              />
            )}
          />
          <label htmlFor="acceptTerms" className="text-body text-ink">
            I accept the{" "}
            <Link href="/terms" className="font-semibold text-action underline-offset-4 hover:underline">
              Terms
            </Link>{" "}
            and the{" "}
            <Link href="/privacy" className="font-semibold text-action underline-offset-4 hover:underline">
              Privacy Policy
            </Link>
            .
          </label>
        </div>
        {errors.acceptTerms ? (
          <p id="acceptTerms-error" role="alert" className="text-caption font-semibold text-warning-ink">
            {errors.acceptTerms.message}
          </p>
        ) : null}
      </div>

      <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
        {isSubmitting ? "Creating account…" : "Create account"}
      </Button>

      <p className="text-center text-body text-ink-muted">
        Already have an account?{" "}
        <Link
          href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
          className="font-semibold text-action hover:underline"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
