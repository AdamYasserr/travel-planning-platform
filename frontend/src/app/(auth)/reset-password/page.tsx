import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/features/auth/components/auth-card";
import { ResetPasswordForm } from "@/features/auth/components/password-reset-forms";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Set a new password", robots: { index: false } };

/** ACC-07: opened from the e-mail link /reset-password?token=... */
export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const { token } = await searchParams;
  const value = Array.isArray(token) ? token[0] : token;
  return (
    <AuthCard title="Set a new password">
      {value ? (
        <ResetPasswordForm token={value} />
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-body text-ink-muted">This link is missing its code. Open the link from the e-mail again, or ask for a new one.</p>
          <Button asChild>
            <Link href="/forgot-password">Request a new link</Link>
          </Button>
        </div>
      )}
    </AuthCard>
  );
}
