import type { Metadata } from "next";
import Link from "next/link";
import { serverApi } from "@/lib/api/server";
import { isApiError, errorMessage } from "@/lib/api/errors";
import { HotelSearchForm } from "@/features/hotels/components/hotel-search-form";
import { HotelResults } from "@/features/hotels/components/hotel-results";
import type { HotelSearchPage, HotelSearchQuery } from "@/features/hotels/types";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Hotels", description: "Search available hotels and compare room prices and guest ratings." };
export const dynamic = "force-dynamic";
type Params = Record<string, string | string[] | undefined>;
export default async function HotelsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const raw = await searchParams;
  const get = (k: string) => typeof raw[k] === "string" ? raw[k] as string : undefined;
  const number = (k: string) => get(k) === undefined || get(k) === "" ? undefined : Number(get(k));
  const query: HotelSearchQuery = { city: get("city"), country: get("country"), checkIn: get("checkIn") ?? "", checkOut: get("checkOut") ?? "", guests: number("guests") ?? 1, rooms: number("rooms") ?? 1, minPrice: number("minPrice"), maxPrice: number("maxPrice"), minRating: number("minRating"), sortBy: get("sortBy") === "rating" ? "rating" : "price", order: get("order") === "asc" ? "asc" : get("order") === "desc" ? "desc" : undefined, page: number("page") ?? 1, limit: 10 };
  const searched = Boolean(get("city") || get("country") || get("checkIn") || get("checkOut"));
  let result: HotelSearchPage | undefined;
  let failure: string | undefined;
  let fieldErrors: Record<string, string> = {};
  if (searched) {
    try { result = await serverApi.get<HotelSearchPage>("/hotels/search", { query: { ...query } }); }
    catch (error) {
      failure = errorMessage(error);
      if (isApiError(error)) fieldErrors = Object.fromEntries(error.fieldErrors.map(e => [e.field, e.messages.join(". ")]));
    }
  }
  const href = (page: number) => {
    const p = new URLSearchParams();
    for (const [key, value] of Object.entries({ ...query, page })) if (value !== undefined && value !== "") p.set(key, String(value));
    return `/hotels?${p}`;
  };
  return <div className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 py-8 sm:px-6">
    <h1 className="text-headline font-bold">Find your next stay</h1>
    <HotelSearchForm key={JSON.stringify(raw)} initial={query} showFilters fieldErrors={fieldErrors} />
    {failure ? <><ErrorState title={failure} /><Link href={href(query.page ?? 1)} className={buttonVariants({ variant: "outline", className: "self-start" })}>Try again</Link></> : result ? <>
      <p aria-live="polite">{result.total} hotels found</p>
      <HotelResults items={result.items} stay={{ checkIn: query.checkIn, checkOut: query.checkOut, guests: query.guests, rooms: query.rooms ?? 1 }} />
      {result.pages > 1 && <nav aria-label="Hotel results pages" className="flex items-center justify-center gap-4">{result.page > 1 && <Link className={buttonVariants({ variant: "outline" })} href={href(result.page - 1)}>Previous</Link>}<span>Page {result.page} of {result.pages}</span>{result.page < result.pages && <Link className={buttonVariants({ variant: "outline" })} href={href(result.page + 1)}>Next</Link>}</nav>}
    </> : <EmptyState title="Where would you like to stay?" description="Choose a destination and travel dates to find available hotels." />}
  </div>;
}
