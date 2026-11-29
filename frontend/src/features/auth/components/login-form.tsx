"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { FormAlert, FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isApiError } from "@/lib/api/errors";
import { applyApiErrors } from "@/lib/forms";
import { formatDateTime } from "@/lib/dates";

import { authApi } from "../api";
import { useAuth } from "../auth-provider";
import { afterLoginPath } from "../roles";
import { loginSchema, type LoginValues } from "../schemas";
import { PasswordInput } from "./password-input";

const REASON_TEXT: Record<string, string> = {
  expired: "Your session expired after 30 minutes without activity. Log in again to continue.",
  "password-changed": "Your password was changed. Log in with the new password.",
  deactivated: "Your account has been deactivated. We are sorry to see you go.",
  registered: "Your account is ready. Log in to continue.",
  reset: "Your password has been reset. Log in with the new password.",
};

/** ACC-05: 423 { lockedUntil } after 5 wrong passwords. */
function lockoutMessage(lockedUntil?: string): string {
  if (!lockedUntil) return "Too many failed attempts. Your account is locked for 15 minutes. Try again later.";
  const minutes = Math.max(1, Math.ceil((new Date(lockedUntil).getTime() - Date.now()) / 60000));
  return `Too many failed attempts. Your account is locked for ${minutes} more minute${minutes === 1 ? "" : "s"} (until ${formatDateTime(lockedUntil)}). Try again then, or reset your password.`;
}

/** ACC-04, ACC-05, ACC-10. */
export function LoginForm({ next, reason }: { next: string | null; reason: string | null }) {
  const router = useRouter();
  const { user, status, setUser } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: { email: "", password: "" },
  });
  const { errors, isSubmitting } = form.formState;

  // Already signed in (e.g. opened /login from a bookmark): go where they were heading.
  useEffect(() => {
    if (status === "authenticated" && user && !submitted) router.replace(afterLoginPath(user, next));
  }, [status, user, next, router, submitted]);

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      const { user: signedIn } = await authApi.login(values);
      setSubmitted(true);
      setUser(signedIn);
      router.replace(afterLoginPath(signedIn, next));
      router.refresh();
    } catch (error) {
      if (isApiError(error) && error.status === 423) setFormError(lockoutMessage(error.lockedUntil));
      else if (isApiError(error) && error.status === 401) setFormError("Invalid email or password.");
      else setFormError(applyApiErrors(error, form.setError, ["email", "password"]));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      {reason && REASON_TEXT[reason] ? <FormAlert tone="info">{REASON_TEXT[reason]}</FormAlert> : null}
      {next && !reason ? <FormAlert tone="info">Log in to continue.</FormAlert> : null}
      <FormAlert>{formError}</FormAlert>

      <FormField id="email" label="Email" error={errors.email?.message}>
        <Input type="email" autoComplete="email" inputMode="email" {...form.register("email")} />
      </FormField>

      <FormField id="password" label="Password" error={errors.password?.message}>
        <PasswordInput autoComplete="current-password" {...form.register("password")} />
      </FormField>

      <div className="-mt-2 flex justify-end">
        <Link href="/forgot-password" className="inline-flex min-h-touch items-center text-body font-semibold text-action hover:underline">
          Forgot your password?
        </Link>
      </div>

      <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
        {isSubmitting ? "Logging in…" : "Log in"}
      </Button>

      <p className="text-center text-body text-ink-muted">
        New here?{" "}
        <Link
          href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"}
          className="font-semibold text-action hover:underline"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
