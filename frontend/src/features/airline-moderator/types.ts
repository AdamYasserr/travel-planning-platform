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