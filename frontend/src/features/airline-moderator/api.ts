import { PAGE_SIZE } from "@/components/shared/pagination";
import { api } from "@/lib/api/client";
import { apiPath, readBody, type Page } from "@/lib/api/shared";
import { ApiError, isApiError } from "@/lib/api/errors";

import type {
  CancelFlightResult,
  CreateFlightInput,
  Flight,
  FlightDetails,
  FlightWithLocalTimes,
  UpdateFlightInput,
  BaggagePolicy,
  CancellationPolicy,
  CancellationTier,
  FlightBookingsPage,
  Airline,
} from "./types";

// TODO(backend gap): there is no endpoint that lists an airline's own flights.
// Proposed contract: GET /flights?airlineId=<id>&status=&page=&limit=  ->  Page<Flight>.
// Set this to true once it exists (and pass airlineId from useAuth()); until then the list shows a fixture.
export const FLIGHT_LIST_ENDPOINT_EXISTS = false;

const ROUTES = [
  ["CAI", "DXB"],
  ["DXB", "LHR"],
  ["LHR", "CAI"],
  ["CAI", "LHR"],
] as const;

const FIXTURE: Flight[] = Array.from({ length: 12 }, (_, i) => {
  const [from, to] = ROUTES[i % ROUTES.length];
  const departure = Date.UTC(2026, 11, 12 + i, 6 + (i % 5), (i % 2) * 30);
  return {
    _id: `fixture-${i + 1}`,
    flightNumber: `XY${100 + i}`,
    airlineId: "fixture-airline",
    departureAirport: from,
    arrivalAirport: to,
    departureTime: new Date(departure).toISOString(),
    arrivalTime: new Date(departure + 4 * 3600 * 1000).toISOString(),
    status: i === 0 ? "Departed" : i === 3 ? "Cancelled" : "Scheduled",
  };
});

export async function listAirlineFlights(page: number): Promise<Page<Flight>> {
  if (FLIGHT_LIST_ENDPOINT_EXISTS) {
    return api.get<Page<Flight>>("/flights", { query: { page, limit: PAGE_SIZE } });
  }
  const start = (page - 1) * PAGE_SIZE;
  return {
    items: FIXTURE.slice(start, start + PAGE_SIZE),
    page,
    limit: PAGE_SIZE,
    total: FIXTURE.length,
    pages: Math.ceil(FIXTURE.length / PAGE_SIZE),
  };
}

/** FLT-03. POST /flights. Times are UTC ISO strings; the backend also returns them as local times. */
export function createFlight(input: CreateFlightInput) {
  return api.post<FlightWithLocalTimes>("/flights", input);
}
/** FLT-17 details (public): local and UTC times, status, cabins. */
export function getFlight(id: string) {
  return api.get<FlightDetails>(`/flights/${id}`);
}

/** FLT-05. PATCH /flights/:id (only Scheduled flights that have not departed). */
export function updateFlight(id: string, input: UpdateFlightInput) {
  return api.patch<FlightWithLocalTimes>(`/flights/${id}`, input);
}

/** FLT-06. POST /flights/:id/cancel. Cancels confirmed bookings with a 100% refund. */
export function cancelFlight(id: string) {
  return api.post<CancelFlightResult>(`/flights/${id}/cancel`);
}

/** Number of bookings on a flight (FLT-29 endpoint, moderator only). Used to lock the airports. */
export async function getFlightBookingCount(id: string): Promise<number> {
  const page = await api.get<{ total: number }>(`/flights/${id}/bookings`, { query: { limit: 1 } });
  return page.total;
}
/** A missing policy is a 404 or an empty answer: treat both as "not set yet". */
async function orNull<T>(request: Promise<T | undefined>): Promise<T | null> {
  try {
    return (await request) ?? null;
  } catch (error) {
    if (isApiError(error) && error.status === 404) return null;
    throw error;
  }
}

export const getBaggagePolicy = (airlineId: string) =>
  orNull(api.get<BaggagePolicy>(`/airlines/${airlineId}/baggage-policy`));

/** FLT-08. Omit currency: the backend uses the platform currency. */
export const saveBaggagePolicy = (airlineId: string, input: Omit<BaggagePolicy, "currency">) =>
  api.put<BaggagePolicy>(`/airlines/${airlineId}/baggage-policy`, input);

export const getCancellationPolicy = (airlineId: string) =>
  orNull(api.get<CancellationPolicy>(`/airlines/${airlineId}/cancellation-policy`));

/** FLT-09. Thresholds must be unique (the backend rejects duplicates too). */
export const saveCancellationPolicy = (airlineId: string, input: { tiers: CancellationTier[]; description?: string }) =>
  api.put<CancellationPolicy>(`/airlines/${airlineId}/cancellation-policy`, input);
/** FLT-29. One row per booking, newest first, 10 per page, optional status filter. */
export function getFlightBookings(id: string, page: number, status?: string) {
  return api.get<FlightBookingsPage>(`/flights/${id}/bookings`, { query: { page, status } });
}

/** FLT-29. Saves the passenger CSV (Confirmed and Completed bookings). Throws ApiError, e.g. 403 for another airline. */
export async function downloadPassengerCsv(id: string): Promise<void> {
  const response = await fetch(apiPath(`/flights/${id}/passengers/export`), { credentials: "include", cache: "no-store" });
  if (!response.ok) throw new ApiError(response.status, await readBody(response));
  const blob = await response.blob();
  const match = /filename="([^"]+)"/.exec(response.headers.get("Content-Disposition") ?? "");
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = match?.[1] ?? `passengers-${id}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
/** FLT-01. GET /airlines/:id (public). */
export const getAirline = (id: string) => api.get<Airline>(`/airlines/${id}`);

/** FLT-01. PATCH /airlines/:id. A moderator can only change their own airline. */
export const updateAirline = (id: string, input: { name?: string; code?: string }) =>
  api.patch<Airline>(`/airlines/${id}`, input);

/** FLT-01. POST /airlines. Administrators only. */
export const createAirline = (input: { name: string; code: string }) => api.post<Airline>("/airlines", input);