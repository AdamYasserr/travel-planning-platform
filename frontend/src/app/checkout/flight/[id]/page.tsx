import Link from "next/link";
import { notFound } from "next/navigation";

import { ErrorState } from "@/components/shared/states";
import { requireUser } from "@/features/auth/server";
import { ApiError } from "@/lib/api/errors";
import { serverApi } from "@/lib/api/server";
import { FlightPaymentForm } from "@/features/flights/components/flight-payment-form";

type FlightBookingCheckout = {
  _id: string;
  reference: string;
  status: string;
  totalPrice: number;
  currency: string;
  passengers: {
    fullName: string;
    dateOfBirth: string;
    type?: string;
    extraBags?: {
      outbound?: number;
      return?: number;
    };
  }[];
  returnSegment?: {
    departureTime: string;
  } | null;
};

export default async function FlightCheckoutPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireUser(`/checkout/flight/${id}`);

  let booking: FlightBookingCheckout;

  try {
    booking = await serverApi.get<FlightBookingCheckout>(
      `/flight-bookings/${id}`,
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();

    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <ErrorState error={error} title="Could not load this booking" />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <Link
        href={`/bookings/flights/${booking._id}`}
        className="text-sm font-medium text-action underline-offset-4 hover:underline"
      >
        ← Back to booking details
      </Link>

      <header>
        <h1 className="text-3xl font-semibold">Flight checkout</h1>
        <p className="mt-2 text-ink-muted">
          Booking reference: {booking.reference}
        </p>
        <p>
          Status: <strong>{booking.status}</strong>
        </p>
      </header>

      <section className="space-y-3 rounded-card bg-surface p-5">
        <h2 className="font-semibold">Passengers</h2>
        {booking.passengers.map((passenger, index) => (
          <div key={`${passenger.fullName}-${index}`} className="text-sm">
            <p className="font-medium">
              {passenger.fullName}
              {passenger.type ? ` · ${passenger.type}` : ""}
            </p>
            <p className="text-ink-muted">
              Extra bags: {passenger.extraBags?.outbound ?? 0} outbound
              {booking.returnSegment
                ? ` · ${passenger.extraBags?.return ?? 0} return`
                : ""}
            </p>
          </div>
        ))}
      </section>

      <section className="flex justify-between rounded-card bg-tint-sand p-5 text-lg font-semibold">
        <span>Total due</span>
        <span>
          {new Intl.NumberFormat(undefined, {
            style: "currency",
            currency: booking.currency,
          }).format(booking.totalPrice)}
        </span>
      </section>
      {booking.status === "Pending Payment" ? (
  <FlightPaymentForm bookingId={booking._id} />
) : (
  <p role="status" className="rounded-card bg-surface p-5">
    This booking is not awaiting payment. Current status: {booking.status}
  </p>
)}


      <p className="text-sm text-ink-muted">
        Review the booking details above before continuing to payment.
      </p>
    </main>
  );
}