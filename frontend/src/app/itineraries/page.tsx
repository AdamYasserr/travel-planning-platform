import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/states";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination, PAGE_SIZE } from "@/components/shared/pagination";
import { AuthHydrator } from "@/features/auth/auth-hydrator";
import { ItineraryList } from "@/features/itineraries/components/itinerary-list";
import type { ItineraryListResponse } from "@/features/itineraries/types";
import { requireUser } from "@/features/auth/server";
import { errorMessage } from "@/lib/api/errors";
import { serverApi } from "@/lib/api/server";

export const metadata: Metadata = {
  title: "My itineraries",
};

export const dynamic = "force-dynamic";

export default async function ItinerariesPage({
  searchParams,
}: PageProps<"/itineraries">) {
  const user = await requireUser("/itineraries");
  const params = await searchParams;
  const rawPage = Array.isArray(params.page) ? params.page[0] : params.page;
  const requestedPage = Number(rawPage ?? "1");
  const page =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  let data: ItineraryListResponse | null = null;
  let loadError: string | null = null;

  try {
    data = await serverApi.get<ItineraryListResponse>("/itineraries", {
      query: { page, limit: PAGE_SIZE },
    });
  } catch (error) {
    loadError = errorMessage(error);
  }

  return (
    <AuthHydrator user={user}>
      <main className="mx-auto w-full max-w-content px-4 py-10">
        <PageHeader
          title="My itineraries"
          description="Plan your trips, one day at a time."
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "My itineraries" },
          ]}
          actions={
            <Button asChild>
              <Link href="/itineraries/new">Create itinerary</Link>
            </Button>
          }
        />

        {loadError ? (
          <ErrorState error={loadError} />
        ) : data ? (
          <>
            <ItineraryList items={data.items} />
            <Pagination
              page={data.pagination.page}
              pages={data.pagination.totalPages}
              hrefFor={(nextPage) => `/itineraries?page=${nextPage}`}
            />
          </>
        ) : null}
      </main>
    </AuthHydrator>
  );
}