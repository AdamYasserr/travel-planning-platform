import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/shared/page-header";
import { homeFor, roleOf } from "@/features/auth/roles";
import { requireRole } from "@/features/auth/server";

export const metadata: Metadata = { title: "Moderator", robots: { index: false } };

/**
 * Landing for moderators whose airline/hotel link is not known yet (GET /api/auth/me does not return
 * airlineId/hotelId). Linked moderators are sent straight to their dashboard.
 */
export default async function ModeratorHome() {
  const user = await requireRole("/moderator", ["airline_moderator", "hotel_moderator", "moderator_unlinked"]);
  if (roleOf(user) !== "moderator_unlinked") redirect(homeFor(user));

  return (
    <div className="mx-auto w-full max-w-content px-4 py-10 sm:px-6">
      <PageHeader title={`Welcome, ${user.name}`} description="Open the dashboard of the provider you manage." />
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { href: "/moderator/airline", title: "Airline dashboard", text: "Flights, cabins and airline policies." },
          { href: "/moderator/hotel", title: "Hotel dashboard", text: "Rooms, availability and reservations." },
        ].map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="flex flex-col gap-1 rounded-card bg-surface p-6 transition-colors hover:bg-tint-sage"
          >
            <span className="text-title font-semibold">{card.title}</span>
            <span className="text-body text-ink-muted">{card.text}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
