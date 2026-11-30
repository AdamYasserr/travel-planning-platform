import { PAGE_SIZE } from "@/components/shared/pagination";
import { api } from "@/lib/api/client";
import type { Page } from "@/lib/api/shared";

import type { CreateFlightInput, Flight, FlightWithLocalTimes } from "./types";

// TODO(backend gap): there is no endpoint that lists an airline's own flights.
// Proposed contract: GET /flights?airlineId=<id>&status=&page=&limit=  ->  Page<Flight>.
// Set this to true once it exists (and pass airlineId from useAuth()); until then the list shows a fixture.
const FLIGHT_LIST_ENDPOINT_EXISTS = false;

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