import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/features/auth/server";
import { serverApi } from "@/lib/api/server";
import { errorMessage, isApiError } from "@/lib/api/errors";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { buttonVariants } from "@/components/ui/button";
import { HotelSearchForm } from "@/features/hotels/components/hotel-search-form";
import { HotelResults } from "@/features/hotels/components/hotel-results";
import type { HotelSearchPage, HotelSearchQuery } from "@/features/hotels/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Hotels for your itinerary" };
type Params = Record<string, string | string[] | undefined>;
interface CityGroup { cityId: string; startDate: string; endDate: string; dayCount: number }
interface Itinerary { title: string; cityGroups: CityGroup[] }
interface ContextResult extends HotelSearchPage { context: { group: number; groups: number; cityId: string; checkIn: string; checkOut: string } }
const cityLabel = (id: string) => id.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
const nextDay = (date: string) => new Date(Date.parse(`${date}T00:00:00Z`) + 86400000).toISOString().slice(0,10);

export default async function ItineraryHotels({ params, searchParams }: { params: Promise<{id: string}>; searchParams: Promise<Params> }) {
  const { id } = await params;
  const raw = await searchParams;
  const get = (key: string) => typeof raw[key] === "string" ? raw[key] as string : undefined;
  const number = (key: string) => get(key) ? Number(get(key)) : undefined;
  const parent = `/itineraries/${encodeURIComponent(id)}`;
  const path = `${parent}/hotels`;
  const currentParams = new URLSearchParams();
  for (const [key,value] of Object.entries(raw)) if (typeof value === "string") currentParams.set(key,value);
  const current = `${path}?${currentParams}`;
  await requireRole(current, ["user"]);
  let itinerary: Itinerary | undefined;
  let loadError: string | undefined;
  try { itinerary = await serverApi.get<Itinerary>(parent); }
  catch (error) { loadError = errorMessage(error); }
  if (!itinerary) return <main className="mx-auto max-w-content space-y-4 p-6"><ErrorState title="Could not load itinerary" error={loadError} /><Link href={current} className="underline">Try again</Link></main>;
  const groups = itinerary.cityGroups;
  if (!groups.length) return <main className="mx-auto max-w-content space-y-4 p-6"><EmptyState title="Add a city to your itinerary first" description="Hotel searches use the dates of a city group." /><Link href={parent} className="underline">Back to itinerary</Link></main>;
  const cityIndex = get("city") ? groups.findIndex(g => g.cityId === get("city")) + 1 : 1;
  const group = number("group") ?? cityIndex;
  const selected = groups[group - 1];
  if (!Number.isSafeInteger(group) || !selected || (get("city") && selected.cityId !== get("city"))) return <main className="mx-auto max-w-content space-y-4 p-6"><EmptyState title="Choose a valid city group" /><Link href={path} className="underline">Choose a city group</Link></main>;
  const checkIn = selected.startDate;
  const checkOut = nextDay(selected.endDate);
  const filters = { guests: number("guests") ?? 1, rooms: number("rooms") ?? 1, minPrice: number("minPrice"), maxPrice: number("maxPrice"), minRating: number("minRating"), sortBy: get("sortBy") === "rating" ? "rating" as const : "price" as const, order: get("order") === "asc" ? "asc" as const : get("order") === "desc" ? "desc" as const : undefined, page: number("page") ?? 1, limit: 10 };
  const initial: HotelSearchQuery = { ...filters, city: selected.cityId, checkIn, checkOut };
  let result: ContextResult | undefined;
  let failure: string | undefined;
  let fieldErrors: Record<string,string> = {};
  try { result = await serverApi.get<ContextResult>(path, { query: { ...filters, group } }); }
  catch (error) { failure = errorMessage(error); if (isApiError(error)) fieldErrors = Object.fromEntries(error.fieldErrors.map(e => [e.field, e.messages.join(". ")])); }
  const href = (nextGroup: number, page = 1) => {
    const qs = new URLSearchParams({ group: String(nextGroup), page: String(page) });
    for (const [key,value] of Object.entries(filters)) if (key !== "page" && value !== undefined) qs.set(key,String(value));
    return `${path}?${qs}`;
  };
  return <main className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 py-8 sm:px-6">
    <Link href={parent} className="underline">Back to itinerary</Link>
    <h1 className="text-headline font-bold">Hotels for {itinerary.title}</h1>
    <nav aria-label="Itinerary city groups" className="flex flex-wrap gap-2">{groups.map((g,i) => <Link key={i} href={href(i+1)} aria-current={group === i+1 ? "page" : undefined} className={buttonVariants({variant: group === i+1 ? "default" : "outline"})}>{cityLabel(g.cityId)} · {g.startDate} – {g.endDate}</Link>)}</nav>
    <p className="text-ink-muted">Your destination and stay dates come from the selected city group. Check-out is the day after its last day.</p>
    <HotelSearchForm key={JSON.stringify(raw)} initial={initial} showFilters fieldErrors={fieldErrors} itineraryContext={{path, group, cityLabel:cityLabel(selected.cityId)}} />
    {failure ? <><ErrorState title={failure} /><Link href={current} className="underline">Try again</Link></> : result ? <>
      <p aria-live="polite">{result.total} hotels found</p>
      <HotelResults items={result.items} stay={{checkIn:result.context.checkIn,checkOut:result.context.checkOut,guests:filters.guests,rooms:filters.rooms}} />
      {result.pages > 1 && <nav aria-label="Hotel results pages" className="flex items-center justify-center gap-4">{result.page > 1 && <Link href={href(group,result.page-1)} className={buttonVariants({variant:"outline"})}>Previous</Link>}<span>Page {result.page} of {result.pages}</span>{result.page < result.pages && <Link href={href(group,result.page+1)} className={buttonVariants({variant:"outline"})}>Next</Link>}</nav>}
    </> : <EmptyState title="No results available" />}
  </main>;
}
