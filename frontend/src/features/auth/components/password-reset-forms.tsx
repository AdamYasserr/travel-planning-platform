"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { FormAlert, FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api/client";
import { applyApiErrors } from "@/lib/forms";

import { PASSWORD_RULE_TEXT, passwordSchema } from "../schemas";
import type { MessageResponse } from "../types";
import { PasswordInput } from "./password-input";

const forgotSchema = z.object({ email: z.string().trim().email("Enter an email like name@example.com.") });
type ForgotValues = z.infer<typeof forgotSchema>;

/** ACC-07: POST /api/auth/forgot-password always answers with the same message. */
export function ForgotPasswordForm() {
  const [sent, setSent] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<ForgotValues>({ resolver: zodResolver(forgotSchema), mode: "onBlur", defaultValues: { email: "" } });
  const { errors, isSubmitting } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      const { message } = await api.post<MessageResponse>("/auth/forgot-password", values);
      setSent(message);
    } catch (error) {
      setFormError(applyApiErrors(error, form.setError, ["email"]));
    }
  });

  if (sent) {
    return (
      <div className="flex flex-col gap-5">
        <FormAlert tone="info">{sent}</FormAlert>
        <Button asChild variant="secondary">
          <Link href="/login">Back to log in</Link>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <FormAlert>{formError}</FormAlert>
      <FormField id="email" label="Email" error={errors.email?.message}>
        <Input type="email" autoComplete="email" inputMode="email" {...form.register("email")} />
      </FormField>
      <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send reset link"}
      </Button>
    </form>
  );
}

const resetSchema = z
  .object({ newPassword: passwordSchema, confirmPassword: z.string().min(1, "Repeat the new password.") })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ["confirmPassword"], message: "The two passwords do not match." });
type ResetValues = z.infer<typeof resetSchema>;

/** ACC-07: the link in the e-mail is /reset-password?token=... (single use, 30 minutes). */
export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
    mode: "onBlur",
    defaultValues: { newPassword: "", confirmPassword: "" },
  });
  const { errors, isSubmitting } = form.formState;

  const onSubmit = form.handleSubmit(async ({ newPassword }) => {
    setFormError(null);
    try {
      await api.post<MessageResponse>("/auth/reset-password", { token, newPassword });
      router.replace("/login?reason=reset");
    } catch (error) {
      setFormError(applyApiErrors(error, form.setError, ["newPassword"]));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <FormAlert>{formError}</FormAlert>
      <FormField id="newPassword" label="New password" hint={PASSWORD_RULE_TEXT} error={errors.newPassword?.message}>
        <PasswordInput autoComplete="new-password" {...form.register("newPassword")} />
      </FormField>
      <FormField id="confirmPassword" label="Repeat new password" error={errors.confirmPassword?.message}>
        <PasswordInput autoComplete="new-password" {...form.register("confirmPassword")} />
      </FormField>
      <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
        {isSubmitting ? "Saving…" : "Set new password"}
      </Button>
      {formError ? (
        <Link href="/forgot-password" className="inline-flex min-h-touch items-center justify-center font-semibold text-action hover:underline">
          Request a new link
        </Link>
      ) : null}
    </form>
  );
}
