"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { api } from "@/lib/api/client";
import { errorMessage } from "@/lib/api/errors";

type PaymentStatusResponse = {
  status: string;
};

type BookingResponse = {
  reference: string;
};

export function FlightPaymentResult({
  bookingId,
  paymentId,
}: {
  bookingId: string;
  paymentId: string;
}) {
  const [status, setStatus] = useState("Checking payment…");
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    let attempts = 0;
    let timer: number | undefined;

    async function checkStatus() {
      try {
        const payment = await api.get<PaymentStatusResponse>(
          `/payments/${paymentId}`,
        );

        if (!active) return;

        if (payment.status === "Succeeded") {
          const booking = await api.get<BookingResponse>(
            `/flight-bookings/${bookingId}`,
          );

          if (!active) return;
          setReference(booking.reference);
          setStatus("Succeeded");
          return;
        }

        if (payment.status !== "Pending") {
          setStatus(payment.status);
          return;
        }

        attempts += 1;
        if (attempts >= 15) {
          setStatus("Pending");
          return;
        }

        setStatus("Payment is processing…");
        timer = window.setTimeout(checkStatus, 2000);
      } catch (reason) {
        if (active) setError(errorMessage(reason));
      }
    }

    void checkStatus();

    return () => {
      active = false;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [bookingId, paymentId]);

  if (error) {
    return (
      <p role="alert" className="rounded-card bg-warning-tint p-5">
        Could not check payment status: {error}
      </p>
    );
  }

  if (status === "Succeeded") {
    return (
      <section className="space-y-4 rounded-card bg-tint-sage p-6">
        <h1 className="text-2xl font-semibold">Booking confirmed</h1>
        <p>Booking reference: {reference}</p>
        <a
          href={`/api/flight-bookings/${bookingId}/e-ticket`}
          className="inline-flex min-h-touch items-center rounded-pill bg-action px-5 font-semibold text-on-action"
        >
          Download e-ticket PDF
        </a>
        <p>
          <Link href={`/bookings/flights/${bookingId}`}>
            View booking details
          </Link>
        </p>
      </section>
    );
  }

  if (status === "Pending") {
    return (
      <section className="space-y-3 rounded-card bg-surface p-5">
        <h1 className="text-xl font-semibold">Payment is still processing</h1>
        <p>Refresh this page in a moment to check the latest status.</p>
        <Link href={`/bookings/flights/${bookingId}`}>
          View booking details
        </Link>
      </section>
    );
  }

  return <p role="status">{status}</p>;
}