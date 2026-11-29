import type { Metadata } from "next";

import { HomeExplorer } from "@/features/home/components/home-explorer";
import { RecentStories } from "@/features/home/components/recent-stories";
import { TripStops } from "@/features/home/components/trip-stops";

export const metadata: Metadata = {
  title: { absolute: "Wayfare · Plan, book and share trips" },
  description:
    "Pick a destination on the map, compare flights and hotels, plan your trip day by day with a budget, and read stories from other travellers.",
};

/** Static page, regenerated every 5 minutes for the stories (ISR, no cookies). */
export const revalidate = 300;

export default function HomePage() {
  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-12 px-4 py-8 sm:px-6 sm:py-12">
      <section aria-labelledby="hero-heading" className="flex flex-col gap-6">
        <div className="flex max-w-2xl flex-col gap-3">
          <h1 id="hero-heading" className="text-headline font-bold sm:text-display">
            Where to next?
          </h1>
          <p className="text-lead text-ink-muted">
            Tap a city to see the route from home, then search flights and hotels for the same trip.
          </p>
        </div>
        <HomeExplorer />
      </section>
      <TripStops />
      <RecentStories />
    </div>
  );
}
