import Link from "next/link";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/states";
import { formatDate } from "@/lib/dates";

import type { ItineraryListItem } from "../types";

export function ItineraryList({ items }: { items: ItineraryListItem[] }) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="No itineraries yet"
        description="Create your first itinerary to start planning a trip."
        action={
          <Button asChild>
            <Link href="/itineraries/new">Create itinerary</Link>
          </Button>
        }
      />
    );
  }

  return (
    <ul className="grid gap-4">
      {items.map((itinerary) => (
        <li key={itinerary._id}>
          <Link
            href={`/itineraries/${itinerary._id}`}
            className="block rounded-card bg-surface p-5 transition-colors hover:bg-tint-sage focus-visible:focus-ring"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-title font-semibold text-ink">
                  {itinerary.title}
                </h2>
                <p className="mt-1 text-body text-ink-muted">
                  {itinerary.countryIds.join(" · ")}
                </p>
              </div>

              <span className="rounded-pill bg-tint-sage px-3 py-1 text-caption font-semibold text-ink">
                {itinerary.visibility === "public" ? "Public" : "Private"}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-caption text-ink-muted">
              <span>Starts {formatDate(itinerary.startDate)}</span>
              <span>
                {itinerary.days.length}{" "}
                {itinerary.days.length === 1 ? "day" : "days"}
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}