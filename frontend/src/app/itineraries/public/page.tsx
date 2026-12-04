import type { Metadata } from "next";
import Link from "next/link";

import { ErrorState } from "@/components/shared/states";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination, PAGE_SIZE } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/shared/form-field";
import { Input } from "@/components/ui/input";
import { PublicItineraryList } from "@/features/itineraries/components/public-itinerary-list";
import type { PublicItinerarySearchResponse } from "@/features/itineraries/types";
import { errorMessage } from "@/lib/api/errors";
import { publicGet } from "@/lib/api/server";

export const metadata: Metadata = {
  title: "Explore public itineraries",
  description: "Find public travel itineraries shared by other travelers.",
};

export const dynamic = "force-dynamic";

export default async function PublicItinerariesPage({
  searchParams,
}: PageProps<"/itineraries/public">) {
  const params = await searchParams;
  const value = (entry: string | string[] | undefined) =>
    Array.isArray(entry) ? entry[0] : entry;

  const city = value(params.city)?.trim() ?? "";
  const country = value(params.country)?.trim() ?? "";
  const from = value(params.from) ?? "";
  const to = value(params.to) ?? "";
  const requestedPage = Number(value(params.page) ?? "1");
  const page =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  let data: PublicItinerarySearchResponse | null = null;
  let loadError: string | null = null;

  try {
    data = await publicGet<PublicItinerarySearchResponse>(
      "/itineraries/public/search",
      {
        query: {
          page,
          limit: PAGE_SIZE,
          ...(city ? { city } : {}),
          ...(country ? { country } : {}),
          ...(from ? { from } : {}),
          ...(to ? { to } : {}),
        },
        revalidate: 0,
      },
    );
  } catch (error) {
    loadError = errorMessage(error);
  }

  function pageHref(nextPage: number) {
    const next = new URLSearchParams();
    if (city) next.set("city", city);
    if (country) next.set("country", country);
    if (from) next.set("from", from);
    if (to) next.set("to", to);
    next.set("page", String(nextPage));
    return `/itineraries/public?${next.toString()}`;
  }

  return (
    <main className="mx-auto w-full max-w-content px-4 py-10">
      <PageHeader
        title="Explore public itineraries"
        description="Browse trips shared by other travelers."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Public itineraries" },
        ]}
      />

      <form
        action="/itineraries/public"
        method="get"
        className="mb-8 grid gap-4 rounded-card bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <FormField id="city" label="City" hint="Use a city name such as Cairo.">
          <Input name="city" defaultValue={city} />
        </FormField>

        <FormField
          id="country"
          label="Country code"
          hint="Use a code such as EG or AE."
        >
          <Input name="country" defaultValue={country} maxLength={2} />
        </FormField>

        <FormField id="from" label="From date">
          <Input type="date" name="from" defaultValue={from} />
        </FormField>

        <FormField id="to" label="To date">
          <Input type="date" name="to" defaultValue={to} />
        </FormField>

        <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-4">
          <Button type="submit">Search itineraries</Button>
          <Button asChild type="button" variant="outline">
            <Link href="/itineraries/public">Clear filters</Link>
          </Button>
        </div>
      </form>

      {loadError ? (
        <ErrorState error={loadError} />
      ) : data ? (
        <>
          <PublicItineraryList items={data.items} />
          <Pagination
            page={data.page}
            pages={data.pages}
            hrefFor={pageHref}
          />
        </>
      ) : null}
    </main>
  );
}