import Link from "next/link";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";

/** Sample trip shown as stops (static example; real public trips live under /itineraries/explore). */
const STOPS = [
  { day: "Days 1–3", city: "Cairo", note: "Pyramids at sunrise, Khan el-Khalili at night", colour: "bg-route-1" },
  { day: "Days 4–6", city: "Dubai", note: "Old souks, the creek by abra, desert evening", colour: "bg-route-2" },
  { day: "Days 7–9", city: "London", note: "Museums, markets and a West End show", colour: "bg-route-3" },
];

/** Home "trip in stops" section. */
export function TripStops() {
  return (
    <section aria-labelledby="stops-heading" className="flex flex-col gap-6 rounded-card bg-tint-sand p-6 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="stops-heading" className="text-headline font-bold">
            A trip, in stops
          </h2>
          <p className="text-body text-ink-muted">Plan day by day, keep a budget, and see it in your own currency.</p>
        </div>
        <Button asChild variant="outline">
          <Link href="/itineraries/explore">Browse trip ideas</Link>
        </Button>
      </div>
      <ol className="grid gap-4 md:grid-cols-3">
        {STOPS.map((stop, index) => (
          <li key={stop.city} className="relative flex flex-col gap-2 rounded-card bg-surface p-5">
            <span className="flex items-center gap-2 text-caption font-semibold text-ink-muted">
              <span className={cn("size-3 rounded-pill", stop.colour)} aria-hidden />
              Stop {index + 1} · {stop.day}
            </span>
            <span className="text-title font-semibold">{stop.city}</span>
            <span className="text-body text-ink-muted">{stop.note}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
