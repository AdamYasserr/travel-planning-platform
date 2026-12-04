import { api } from "@/lib/api/client";

export interface FlightBookingSegment {
  flightId: string;
  cabinId: string;
}

export interface FlightBookingPassenger {
  fullName: string;
  dateOfBirth: string;
  nationality: string;
  passportNumber?: string;
  passportExpiry?: string;
  nationalId?: string;
  extraBags?: {
  outbound?: number;
  return?: number;
};
}

export interface CreateFlightBookingHold {
  outbound: FlightBookingSegment;
  return?: FlightBookingSegment;
  passengers: FlightBookingPassenger[];
  policiesAccepted: boolean;
}

export interface FlightBookingHold {
  _id: string;
  reference: string;
  status: string;
  holdExpiresAt: string;
  totalPrice: number;
  currency: string;
}

export function createFlightBookingHold(
  request: CreateFlightBookingHold,
): Promise<FlightBookingHold> {
  return api.post<FlightBookingHold>("/flight-bookings/hold", request);
}

export interface FlightPayment {
  paymentId: string;
  clientSecret: string | null;
  amount: number;
  amountMinor: number;
  currency: string;
  status: string;
  holdExpiresAt: string;
}

export function createFlightPayment(
  bookingId: string,
): Promise<FlightPayment> {
  return api.post<FlightPayment>("/payments", {
    bookingType: "flight",
    bookingId,
  });
}