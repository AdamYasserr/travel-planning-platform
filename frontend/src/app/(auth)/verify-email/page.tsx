import type { Metadata } from "next";

import { AuthCard } from "@/features/auth/components/auth-card";
import { VerifyEmail } from "@/features/auth/components/verify-email";

export const metadata: Metadata = { title: "Verify e-mail", robots: { index: false } };

/** ACC-02: opened from the e-mail link /verify-email?token=... */
export default async function VerifyEmailPage({ searchParams }: PageProps<"/verify-email">) {
  const { token } = await searchParams;
  const value = Array.isArray(token) ? token[0] : token;
  return (
    <AuthCard title="Verify your e-mail">
      {value ? (
        <VerifyEmail token={value} />
      ) : (
        <p className="text-body text-ink-muted">This link is missing its code. Open the link from the e-mail again.</p>
      )}
    </AuthCard>
  );
}
