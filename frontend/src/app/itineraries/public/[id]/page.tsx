import Image from "next/image";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/shared/page-header";
import { PublicItineraryActions } from "@/features/itineraries/components/public-itinerary-actions";
import { isApiError, errorMessage } from "@/lib/api/errors";
import { formatDate } from "@/lib/dates";
import { publicGet } from "@/lib/api/server";
import type { PublicItineraryDetail } from "@/features/itineraries/types";

export const revalidate = 300;

export default async function PublicItineraryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let itinerary: PublicItineraryDetail;

  try {
    itinerary = await publicGet<PublicItineraryDetail>(
      `/itineraries/public/${id}`,
      { revalidate: 300 },
    );
  } catch (error) {
    if (isApiError(error) && error.status === 404) {
      notFound();
    }

    return (
      <main className="mx-auto w-full max-w-content px-4 py-10">
        <p
          role="alert"
          className="rounded-card bg-warning-tint p-5 text-body text-warning-ink"
        >
          {errorMessage(error)}
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-content px-4 py-10">
      <PageHeader
        title={itinerary.title}
        description={`Shared by ${itinerary.author.name}`}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Public itineraries", href: "/itineraries/public" },
          { label: itinerary.title },
        ]}
      />

      <div className="mb-8">
        <PublicItineraryActions itineraryId={itinerary.id} />
      </div>

      <section className="mb-8 rounded-card bg-tint-sage p-5">
        <h2 className="text-title font-semibold text-ink">Trip overview</h2>
        <p className="mt-2 text-body text-ink-muted">
          Countries: {itinerary.countryIds.join(" · ")}
        </p>
        <p className="mt-1 text-body text-ink-muted">
          {formatDate(itinerary.startDate)}
          {itinerary.endDate ? ` – ${formatDate(itinerary.endDate)}` : ""}
        </p>

        {itinerary.clonedFrom ? (
          <p className="mt-2 text-caption text-ink-muted">
            Based on a trip by {itinerary.clonedFrom.authorName}
          </p>
        ) : null}
      </section>

      <section aria-labelledby="public-days-heading">
        <h2
          id="public-days-heading"
          className="mb-4 text-title font-semibold text-ink"
        >
          Itinerary days
        </h2>

        {itinerary.days.length === 0 ? (
          <p className="rounded-card bg-tint-sand p-5 text-body text-ink-muted">
            This itinerary has no days to show.
          </p>
        ) : (
          <ol className="flex flex-col gap-4">
            {itinerary.days.map((day) => (
              <li key={day.id} className="rounded-card bg-surface p-5">
                <h3 className="text-title font-semibold text-ink">
                  Day {day.dayNumber} · {day.cityId}
                </h3>
                <time
                  dateTime={day.date}
                  className="text-caption text-ink-muted"
                >
                  {formatDate(day.date)}
                </time>

                {day.notes ? (
                  <p className="mt-3 text-body text-ink-muted">{day.notes}</p>
                ) : null}

                {day.activities.length === 0 ? (
                  <p className="mt-3 text-body text-ink-muted">
                    No activities listed for this day.
                  </p>
                ) : (
                  <ul className="mt-4 flex flex-col gap-3">
                    {day.activities.map((activity) => (
                      <li
                        key={activity.id}
                        className="rounded-card bg-tint-sage p-4"
                      >
                        <h4 className="font-semibold text-ink">
                          {activity.name}
                        </h4>

                        {activity.time ? (
                          <p className="mt-1 text-caption text-ink-muted">
                            {activity.time}
                          </p>
                        ) : null}

                        {activity.description ? (
                          <p className="mt-2 text-body text-ink-muted">
                            {activity.description}
                          </p>
                        ) : null}

                        {activity.images.length > 0 ? (
                          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                            {activity.images.map((image) => (
                              <li key={image.id}>
                                <a
                                  href={image.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="block overflow-hidden rounded-card"
                                >
                                  <Image
                                    src={image.url}
                                    alt={`${activity.name} photo`}
                                    width={640}
                                    height={400}
                                    unoptimized
                                    className="h-48 w-full object-cover"
                                  />
                                </a>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}