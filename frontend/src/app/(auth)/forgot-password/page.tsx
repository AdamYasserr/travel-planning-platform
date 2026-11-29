import type { Metadata } from "next";

import { AuthCard } from "@/features/auth/components/auth-card";
import { ForgotPasswordForm } from "@/features/auth/components/password-reset-forms";

export const metadata: Metadata = { title: "Reset password", description: "Get a link to reset your Wayfare password." };

/** ACC-07 */
export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Reset your password" description="Enter your account email and we will send you a reset link.">
      <ForgotPasswordForm />
    </AuthCard>
  );
}
