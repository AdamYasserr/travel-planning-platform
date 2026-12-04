import Link from "next/link";
import { notFound } from "next/navigation";

import { ErrorState } from "@/components/shared/states";
import { requireUser } from "@/features/auth/server";
import { ItineraryFlightSearch } from "@/features/itineraries/components/itinerary-flight-search";
import { ApiError } from "@/lib/api/errors";
import { serverApi } from "@/lib/api/server";

type ItineraryDetails = {
  _id: string;
  title: string;
  startDate: string;
  endDate?: string | null;
  days: {
    dayNumber: number;
    cityId: string;
    date: string;
  }[];
};

export default async function ItineraryDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireUser(`/itineraries/${id}`);

  let itinerary: ItineraryDetails;

  try {
    itinerary = await serverApi.get<ItineraryDetails>(`/itineraries/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();

    return (
      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <ErrorState error={error} title="Could not load this itinerary" />
      </main>
    );
  }

  const days = [...(itinerary.days ?? [])].sort(
    (first, second) => first.dayNumber - second.dayNumber,
  );
  const firstDay = days[0];
  const lastDay = days[days.length - 1];
  const tripEndDate =
    itinerary.endDate ?? lastDay?.date ?? itinerary.startDate;

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8">
      <Link
        href="/profile"
        className="text-sm font-medium text-action underline-offset-4 hover:underline"
      >
        ← Back
      </Link>

      <header className="space-y-2">
        <h1 className="text-3xl font-semibold">{itinerary.title}</h1>
        <p className="text-ink-muted">
          {itinerary.startDate.slice(0, 10)} – {tripEndDate.slice(0, 10)}
        </p>
      </header>

      <section className="space-y-3 rounded-card bg-surface p-5">
        <h2 className="text-xl font-semibold">Trip days</h2>
        {days.length ? (
          days.map((day) => (
            <p key={day.dayNumber}>
              Day {day.dayNumber}: {day.cityId} · {day.date.slice(0, 10)}
            </p>
          ))
        ) : (
          <p className="text-ink-muted">
            Add the first day and its city to search for flights for this trip.
          </p>
        )}
      </section>

      {firstDay && (
        <ItineraryFlightSearch
          firstDayCityId={firstDay.cityId}
          tripStartDate={itinerary.startDate}
          tripEndDate={tripEndDate}
        />
      )}
    </main>
  );
}