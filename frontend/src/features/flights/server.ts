import { publicGet } from "@/lib/api/server";
import type {
  FlightSearchQuery,
  FlightSearchResponse,
} from "./types";

export function searchFlights(
  query: FlightSearchQuery,
): Promise<FlightSearchResponse> {
  return publicGet<FlightSearchResponse>("/flights/search", {
    query: { ...query },
    revalidate: 0,
  });
}