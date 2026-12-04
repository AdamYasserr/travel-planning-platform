import { searchFlights } from "@/features/flights/server";
import type { FlightSearchQuery } from "@/features/flights/types";
import { FlightSearchForm } from "@/features/flights/components/flight-search-form";
import { FlightResultsFilters } from "@/features/flights/components/flight-results-filters";
import { FlightSearchResults } from "@/features/flights/components/flight-search-results";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function makeQuery(
  params: Record<string, string | string[] | undefined>,
): FlightSearchQuery | null {
  const origin = first(params.origin);
  const destination = first(params.destination);
  const departureDate = first(params.departureDate);

  if (!origin || !destination || !departureDate) {
    return null;
  }

  const query: FlightSearchQuery = { origin, destination, departureDate };

  const optionalStrings = ["returnDate", "cabinClass", "sortBy", "order"] as const;

  for (const key of optionalStrings) {
    const value = first(params[key]);
    if (value) Object.assign(query, { [key]: value });
  }

  const optionalNumbers = [
    "adults",
    "children",
    "infants",
    "minPrice",
    "maxPrice",
    "page",
    "limit",
  ] as const;

  for (const key of optionalNumbers) {
    const value = first(params[key]);
    if (value && Number.isFinite(Number(value))) {
      Object.assign(query, { [key]: Number(value) });
    }
  }

  return query;
}

async function SearchResults({ query }: { query: FlightSearchQuery }) {
  try {
    const response = await searchFlights(query);

    return (
      <FlightSearchResults
        outbound={response.outbound}
        returnFlights={response.return}
        roundTrip={Boolean(query.returnDate)}
      />
    );
  } catch {
    return (
      <p
        role="alert"
        className="rounded-lg border border-destructive/40 bg-destructive/5 p-6 text-sm"
      >
        We couldn’t load flights right now. Please try again.
      </p>
    );
  }
}

export default async function FlightsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const query = makeQuery(params);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Find flights</h1>
        <p className="mt-2 text-muted-foreground">
          Search available flights and compare departure times and fares.
        </p>
      </header>

      <FlightSearchForm />

      {!query ? (
        <p className="rounded-lg border border-dashed border-border p-6 text-muted-foreground">
          Enter your route and travel date to search for flights.
        </p>
      ) : (
        <section aria-live="polite" className="space-y-4">
          <h2 className="text-xl font-semibold">Search results</h2>
          <FlightResultsFilters query={query} />
          <SearchResults query={query} />
        </section>
      )}
    </main>
  );
}