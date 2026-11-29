"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api/errors";

import { authApi } from "../api";

/** ACC-02: shown while a self-registered user has not verified their e-mail. */
export function EmailVerificationNotice({ email }: { email: string }) {
  const [pending, setPending] = useState(false);

  const resend = async () => {
    setPending(true);
    try {
      const { message } = await authApi.resendVerification();
      toast.success(message);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setPending(false);
    }
  };

  return (
    <section aria-labelledby="verify-heading" className="flex flex-col gap-3 rounded-card bg-tint-sand p-6">
      <h2 id="verify-heading" className="text-title font-semibold">
        Verify your e-mail
      </h2>
      <p className="text-body text-ink">
        We sent a link to <strong>{email}</strong>. Open it to confirm your address; bookings need a verified e-mail.
      </p>
      <Button variant="secondary" className="w-fit" onClick={resend} disabled={pending} aria-busy={pending}>
        {pending ? "Sending…" : "Send a new link"}
      </Button>
    </section>
  );
}

/**
 * ACC-12: deactivate the account. The backend refuses (409) while upcoming Confirmed bookings exist and
 * says why; the dialog shows that reason. On success the cookies are cleared and the user goes to login.
 */
export function DeactivateAccountSection() {
  const queryClient = useQueryClient();

  const deactivate = async () => {
    await authApi.deactivate();
    queryClient.clear();
    // Full reload: the backend cleared the cookies, so nothing of the old session may stay in memory.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/login?reason=deactivated");
  };

  return (
    <section aria-labelledby="deactivate-heading" className="flex flex-col gap-3 rounded-card bg-warning-tint p-6">
      <h2 id="deactivate-heading" className="text-title font-semibold text-warning-ink">
        Deactivate account
      </h2>
      <p className="text-body text-warning-ink">
        You will be signed out and will not be able to log in again. Your published stories are hidden and public trips
        become private. You cannot deactivate while you have upcoming confirmed bookings.
      </p>
      <ConfirmDialog
        title="Deactivate your account?"
        description="This cannot be undone from the app. Your stories will be hidden and your public trips made private."
        confirmLabel="Deactivate account"
        cancelLabel="Keep my account"
        onConfirm={deactivate}
        trigger={
          <Button variant="destructive" className="w-fit">
            Deactivate account
          </Button>
        }
      />
    </section>
  );
}
