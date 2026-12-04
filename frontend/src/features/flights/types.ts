export type CabinClass =
  | "Economy"
  | "Premium Economy"
  | "Business"
  | "First";

export type FlightSortBy = "price" | "duration" | "departure";
export type SortOrder = "asc" | "desc";

export interface FlightSearchQuery {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  adults?: number;
  children?: number;
  infants?: number;
  cabinClass?: CabinClass;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: FlightSortBy;
  order?: SortOrder;
  page?: number;
  limit?: number;
}

export interface FlightAirport {
  iata_code: string;
  name: string;
  city: string;
  city_id: string;
  time_zone: string;
}

export interface LocalFlightTime {
  airport: FlightAirport;
  local: string;
  utcOffset: string;
  timeZone: string;
  utc: string;
}

export interface FlightSearchCabin {
  id: string;
  cabinClass: CabinClass;
  price: number;
  currency: string;
  seatsRemaining: number;
  baggage: {
    freeBags: number;
    maxWeightPerBagKg: number;
  };
  estimatedTotal: number;
}

export interface FlightSearchResult {
  id: string;
  flightNumber: string;
  status: string;
  airline: {
    id: string;
    name: string;
    code: string;
    logo: string | null;
  } | null;
  departure: LocalFlightTime;
  arrival: LocalFlightTime;
  durationMinutes: number;
  cabins: FlightSearchCabin[];
}

export interface FlightSearchPage {
  items: FlightSearchResult[];
  page: number;
  limit: number;
  total: number;
  pages: number;
  message?: string;
}

export interface FlightSearchResponse {
  outbound: FlightSearchPage;
  return: FlightSearchPage | null;
}