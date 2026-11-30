/** Flight as the backend returns it (flight.schema.ts). Times are UTC ISO strings. */
export type FlightStatus = "Scheduled" | "Cancelled" | "Departed";

export interface Flight {
  _id: string;
  flightNumber: string;
  airlineId: string;
  departureAirport: string; // IATA code, e.g. "CAI"
  arrivalAirport: string;
  departureTime: string;
  arrivalTime: string;
  status: FlightStatus;
}

/** POST /flights and PATCH /flights/:id also return each time as local wall-clock time at its airport. */
export interface FlightWithLocalTimes extends Flight {
  departureTimeLocal: string; // "2026-12-08T14:05:00" at the departure airport
  departureTimeZone: string;
  arrivalTimeLocal: string;
  arrivalTimeZone: string;
}

export interface CreateFlightInput {
  flightNumber: string;
  airlineId: string;
  departureAirport: string;
  arrivalAirport: string;
  departureTime: string;
  arrivalTime: string;
}
export interface LocalInstant {
  local: string; // "2026-12-08T14:05:00" wall-clock at the airport
  utcOffset: string;
  timeZone: string;
  utc: string;
}

export interface AirportInfo {
  iata_code: string;
  name: string;
  city: string;
  city_id: string;
  time_zone: string;
}

export interface FlightCabin {
  id: string;
  cabinClass: string;
  price: number;
  currency: string;
  totalSeats: number;
  seatsRemaining: number;
  baggage: { freeBags: number; maxWeightPerBagKg: number };
}

/** GET /flights/:id */
export interface FlightDetails {
  id: string;
  flightNumber: string;
  status: FlightStatus;
  airline: { id: string; name: string; code: string; logo: string | null } | null;
  departure: LocalInstant & { airport: AirportInfo };
  arrival: LocalInstant & { airport: AirportInfo };
  durationMinutes: number;
  bookable: boolean;
  cabins: FlightCabin[];
}

export type UpdateFlightInput = Partial<Omit<CreateFlightInput, "airlineId">>;

export interface CancelFlightResult {
  flight: FlightWithLocalTimes;
  cancelledBookings: number;
  expiredHolds: number;
  refunds: number;
}
export interface CancellationTier {
  daysBeforeDeparture: number;
  refundPercentage: number;
}

export interface CancellationPolicy {
  tiers: CancellationTier[];
  description?: string | null;
}

export interface BaggagePolicy {
  carryOnAllowanceKg: number;
  checkedBaggageAllowanceKg: number;
  pricePerExtraBag: number;
  maxExtraBagsPerPassenger: number;
  currency?: string;
}