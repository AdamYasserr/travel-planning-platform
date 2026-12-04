import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ErrorState } from "@/components/shared/states";
import { PageHeader } from "@/components/shared/page-header";
import { AuthHydrator } from "@/features/auth/auth-hydrator";
import { requireUser } from "@/features/auth/server";
import { EditItineraryForm } from "@/features/itineraries/components/edit-itinerary-form";
import { ItineraryActions } from "@/features/itineraries/components/itinerary-actions";
import { ItineraryOverview } from "@/features/itineraries/components/itinerary-overview";
import type { ItineraryDetail } from "@/features/itineraries/types";
import { errorMessage, isApiError } from "@/lib/api/errors";
import { formatDate } from "@/lib/dates";
import { serverApi } from "@/lib/api/server";

export const metadata: Metadata = {
  title: "Itinerary",
};

export const dynamic = "force-dynamic";

export default async function ItineraryPage({
  params,
  searchParams,
}: PageProps<"/itineraries/[id]">) {
  const { id } = await params;
  const queryParams = await searchParams;
  const requestedCurrency = Array.isArray(queryParams.currency)
    ? queryParams.currency[0]
    : queryParams.currency;

  const user = await requireUser(`/itineraries/${id}`);
  const currency = requestedCurrency?.trim() || user.preferredCurrency;

  let itinerary: ItineraryDetail | null = null;
  let loadError: string | null = null;

  try {
    itinerary = await serverApi.get<ItineraryDetail>(`/itineraries/${id}`, {
      query: { currency },
    });
  } catch (error) {
    if (isApiError(error) && error.status === 404) notFound();
    loadError = errorMessage(error);
  }

  return (
    <AuthHydrator user={user}>
      <main className="mx-auto w-full max-w-content px-4 py-10">
        {loadError ? (
          <>
            <PageHeader
              title="Itinerary"
              back={{ href: "/itineraries", label: "Back to my itineraries" }}
            />
            <ErrorState error={loadError} />
          </>
        ) : itinerary ? (
          <>
            <PageHeader
              title={itinerary.title}
              description={`${itinerary.countryIds.join(" · ")} · Starts ${formatDate(itinerary.startDate)}`}
              back={{ href: "/itineraries", label: "Back to my itineraries" }}
            />

            <div className="mt-4">
              <ItineraryActions
                itineraryId={itinerary._id}
                title={itinerary.title}
                visibility={itinerary.visibility}
              />
            </div>

            <div className="mt-8">
              <EditItineraryForm itinerary={itinerary} />
            </div>

            <div className="mt-8">
              <ItineraryOverview itinerary={itinerary} />
            </div>
          </>
        ) : null}
      </main>
    </AuthHydrator>
  );
}