import Link from "next/link";

import { EmptyState } from "@/components/shared/states";
import { formatDate } from "@/lib/dates";

import type { PublicItinerarySearchItem } from "../types";

export function PublicItineraryList({
  items,
}: {
  items: PublicItinerarySearchItem[];
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="No public itineraries found"
        description="Try changing your city, country, or date filters."
      />
    );
  }

  return (
    <ul className="grid gap-4">
      {items.map((itinerary) => (
        <li key={itinerary.id}>
          <Link
            href={`/itineraries/public/${itinerary.id}`}
            className="block rounded-card bg-surface p-5 transition-colors hover:bg-tint-sage focus-visible:focus-ring"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-title font-semibold text-ink">
                  {itinerary.title}
                </h2>
                <p className="mt-1 text-body text-ink-muted">
                  By {itinerary.author.name}
                </p>
              </div>

              <span className="rounded-pill bg-tint-sand px-3 py-1 text-caption text-ink">
                {itinerary.dayCount}{" "}
                {itinerary.dayCount === 1 ? "day" : "days"}
              </span>
            </div>

            <p className="mt-4 text-body text-ink">
              Countries: {itinerary.countryIds.join(" · ")}
            </p>

            {itinerary.cities.length > 0 ? (
              <p className="mt-1 text-body text-ink-muted">
                Cities: {itinerary.cities.join(" · ")}
              </p>
            ) : null}

            <p className="mt-3 text-caption text-ink-muted">
              {formatDate(itinerary.startDate)}
              {itinerary.endDate
                ? ` – ${formatDate(itinerary.endDate)}`
                : ""}
            </p>

            {itinerary.clonedFrom ? (
              <p className="mt-2 text-caption text-ink-muted">
                Cloned from {itinerary.clonedFrom.authorName}
              </p>
            ) : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}