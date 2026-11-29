import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Terms", description: "Terms of use of the Wayfare travel planning platform." };

/** Static page linked from registration (ACC-01 consent). */
export default function TermsPage() {
  return (
    <article className="mx-auto w-full max-w-prose px-4 py-10">
      <PageHeader title="Terms of use" description="University project, Winter 2026." />
      <div className="flex flex-col gap-4 text-body text-ink">
        <p>Wayfare is a student project for GIU Software Project I. Bookings and payments run in Stripe test mode: no real money moves and no real tickets are issued.</p>
        <p>Use a real-looking but fake identity when testing. Do not enter real card numbers; use Stripe test cards only.</p>
        <p>Content you post (stories, comments, reviews) must be respectful. Administrators may hide content or suspend accounts that break these rules.</p>
      </div>
    </article>
  );
}
