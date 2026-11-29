/**
 * The ONE place the home page gets its search forms from. Today they are stand-ins that only build the
 * search URL (with the backend's own query names). When P2 / P3 ship their forms, change one line each:
 *   export { FlightSearchForm } from "@/features/flights/components/flight-search-form";
 *   export { HotelSearchForm } from "@/features/hotels/components/hotel-search-form";
 * The real forms must accept the props below (the home map passes the chosen destination in).
 */
export interface FlightSearchFormProps {
  /** IATA code, e.g. "CAI". */
  defaultOrigin?: string;
  /** IATA code, e.g. "DXB"; null when nothing is picked on the map. */
  defaultDestination?: string | null;
}

export interface HotelSearchFormProps {
  /** City id from GET /cities, e.g. "dubai". */
  defaultCity?: string | null;
  /** Display name for defaultCity, e.g. "Dubai". */
  defaultCityLabel?: string | null;
}

export { FlightQuickSearch as FlightSearchForm } from "./components/flight-quick-search";
export { HotelQuickSearch as HotelSearchForm } from "./components/hotel-quick-search";
