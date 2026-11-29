import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Privacy", description: "How Wayfare handles your account data." };

/** Static page linked from registration (ACC-01 consent). */
export default function PrivacyPage() {
  return (
    <article className="mx-auto w-full max-w-prose px-4 py-10">
      <PageHeader title="Privacy policy" description="University project, Winter 2026." />
      <div className="flex flex-col gap-4 text-body text-ink">
        <p>We store your name, email, phone number and preferred currency to run your account, plus your bookings, trips and posts.</p>
        <p>Your session lives in secure, http-only cookies. The app never stores your password or tokens in the browser.</p>
        <p>Card details go straight to Stripe (test mode). We never see or store them.</p>
        <p>You can deactivate your account from your profile at any time, unless you have upcoming confirmed bookings.</p>
      </div>
    </article>
  );
}
