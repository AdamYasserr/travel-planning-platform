"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { FormAlert, FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { isApiError } from "@/lib/api/errors";
import { applyApiErrors } from "@/lib/forms";

import { authApi } from "../api";
import { PASSWORD_RULE_TEXT, changePasswordSchema, type ChangePasswordValues } from "../schemas";
import { PasswordInput } from "./password-input";

/**
 * ACC-08 (and the forced change of ACC-07a / ACC-13). The backend ends every session on success,
 * so the user logs in again with the new password.
 */
export function ChangePasswordForm({ forced }: { forced: boolean }) {
  const queryClient = useQueryClient();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  const { errors, isSubmitting } = form.formState;

  const onSubmit = form.handleSubmit(async ({ currentPassword, newPassword }) => {
    setFormError(null);
    try {
      await authApi.changePassword({ currentPassword, newPassword });
      queryClient.clear();
      // Full reload: the backend cleared the cookies, so the old session must not linger in memory.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/login?reason=password-changed");
    } catch (error) {
      if (isApiError(error) && error.status === 401) {
        form.setError("currentPassword", { type: "server", message: error.message }, { shouldFocus: true });
      } else if (isApiError(error) && error.status === 409) {
        form.setError("newPassword", { type: "server", message: error.message }, { shouldFocus: true });
      } else {
        setFormError(applyApiErrors(error, form.setError, ["currentPassword", "newPassword"]));
      }
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      {forced ? (
        <FormAlert tone="info">
          Your password is temporary. Set a new one before you continue.
        </FormAlert>
      ) : null}
      <FormAlert>{formError}</FormAlert>

      <FormField
        id="currentPassword"
        label={forced ? "Temporary password" : "Current password"}
        error={errors.currentPassword?.message}
      >
        <PasswordInput autoComplete="current-password" {...form.register("currentPassword")} />
      </FormField>

      <FormField id="newPassword" label="New password" hint={PASSWORD_RULE_TEXT} error={errors.newPassword?.message}>
        <PasswordInput autoComplete="new-password" {...form.register("newPassword")} />
      </FormField>

      <FormField id="confirmPassword" label="Repeat new password" error={errors.confirmPassword?.message}>
        <PasswordInput autoComplete="new-password" {...form.register("confirmPassword")} />
      </FormField>

      <p className="text-caption text-ink-muted">You will be signed out everywhere and asked to log in again.</p>

      <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
        {isSubmitting ? "Changing password…" : "Change password"}
      </Button>
    </form>
  );
}
