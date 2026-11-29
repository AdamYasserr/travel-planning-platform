import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthHydrator } from "@/features/auth/auth-hydrator";
import { AuthCard } from "@/features/auth/components/auth-card";
import { ChangePasswordForm } from "@/features/auth/components/change-password-form";
import { getCurrentUser } from "@/features/auth/server";

export const metadata: Metadata = { title: "Change password", robots: { index: false } };

/** ACC-08, and the forced change after an admin reset (ACC-07a) or a new moderator's first login (ACC-13). */
export default async function ChangePasswordPage() {
  // Not requireUser(): that would send a user with a temporary password back here in a loop.
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/change-password");

  return (
    <AuthHydrator user={user}>
      <AuthCard
        title={user.mustChangePassword ? "Set a new password" : "Change password"}
        description={user.mustChangePassword ? "One step before you start." : "Choose a password you do not use anywhere else."}
      >
        <ChangePasswordForm forced={user.mustChangePassword} />
      </AuthCard>
    </AuthHydrator>
  );
}
