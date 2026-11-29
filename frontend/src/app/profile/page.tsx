import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { AuthHydrator } from "@/features/auth/auth-hydrator";
import { DeactivateAccountSection, EmailVerificationNotice } from "@/features/auth/components/account-sections";
import { ProfileForm } from "@/features/auth/components/profile-form";
import { requireUser } from "@/features/auth/server";

export const metadata: Metadata = { title: "Profile", robots: { index: false } };

/** ACC-09 / ACC-12. Server-rendered for the signed-in user (guests go to /login?next=/profile). */
export default async function ProfilePage() {
  const user = await requireUser("/profile");

  return (
    <AuthHydrator user={user}>
      <div className="mx-auto flex w-full max-w-prose flex-col gap-6 px-4 py-10">
        <PageHeader
          title="Your profile"
          description="Keep your details up to date."
          breadcrumbs={[{ label: "Home", href: "/" }, { label: "Profile" }]}
          className="pb-0"
        />

        {user.emailVerified === false ? <EmailVerificationNotice email={user.email} /> : null}

        <section aria-labelledby="details-heading" className="flex flex-col gap-5 rounded-card bg-surface p-6">
          <h2 id="details-heading" className="text-title font-semibold">
            Personal details
          </h2>
          <ProfileForm user={user} />
        </section>

        <section aria-labelledby="security-heading" className="flex flex-col gap-3 rounded-card bg-surface p-6">
          <h2 id="security-heading" className="text-title font-semibold">
            Password
          </h2>
          <p className="text-body text-ink-muted">Changing your password signs you out on every device.</p>
          <Button asChild variant="secondary" className="w-fit">
            <Link href="/change-password">Change password</Link>
          </Button>
        </section>

        {user.role === "user" ? <DeactivateAccountSection /> : null}
      </div>
    </AuthHydrator>
  );
}
