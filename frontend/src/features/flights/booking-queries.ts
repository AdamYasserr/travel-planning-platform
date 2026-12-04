import "server-only";

import { serverApi } from "@/lib/api/server";

export type BookingGroup = "upcoming" | "past" | "cancelled";

export interface FlightBookingListItem {
  _id: string;
  reference: string;
  status: string;
  flightId: string;
  departureTime: string;
  tripType?: "one-way" | "round-trip";
  returnSegment?: {
    flightId: string;
    departureTime: string;
    cabinClass: string;
  } | null;
  cabinClass: string;
  passengers: {
    fullName: string;
    dateOfBirth: string;
    type?: "adult" | "child" | "infant";
  }[];
  totalPrice: number;
  currency: string;
  holdExpiresAt?: string | null;
}

export interface FlightBookingListResponse {
  items: FlightBookingListItem[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

export function listMyFlightBookings(
  group: BookingGroup,
  page = 1,
): Promise<FlightBookingListResponse> {
  return serverApi.get<FlightBookingListResponse>("/flight-bookings", {
    query: { group, page, limit: 10 },
  });
}