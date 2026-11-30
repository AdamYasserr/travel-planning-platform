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
