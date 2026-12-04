"use client";

import { useState } from "react";
import { api } from "@/lib/api/client";

interface CancellationTier {
  daysBeforeDeparture: number;
  refundPercentage: number;
}

interface CancelResponse {
  refundPercentage?: number;
  refundStatus?: string;
}

interface FlightBookingCancelProps {
  bookingId: string;
  status: string;
  departureTime: string;
  totalPrice: number;
  currency: string;
  cancellationTiers: CancellationTier[];
}

function getRefundPercentage(
  departureTime: string,
  tiers: CancellationTier[],
): number {
  const today = new Date();
  const departure = new Date(departureTime);

  // Match the backend's calendar-day calculation in UTC.
  const todayUtc = Date.UTC(
    today.getUTCFullYear(),
    today.getUTCMonth(),
    today.getUTCDate(),
  );
  const departureUtc = Date.UTC(
    departure.getUTCFullYear(),
    departure.getUTCMonth(),
    departure.getUTCDate(),
  );
  const daysBeforeDeparture = Math.floor(
    (departureUtc - todayUtc) / (24 * 60 * 60 * 1000),
  );

  const matchingTier = [...tiers]
    .sort((a, b) => b.daysBeforeDeparture - a.daysBeforeDeparture)
    .find((tier) => daysBeforeDeparture >= tier.daysBeforeDeparture);

  return matchingTier?.refundPercentage ?? 0;
}

export function FlightBookingCancel({
  bookingId,
  status,
  departureTime,
  totalPrice,
  currency,
  cancellationTiers,
}: FlightBookingCancelProps) {
  const [isCancelling, setIsCancelling] = useState(false);
  const [message, setMessage] = useState("");

  const isConfirmed = status.toLowerCase() === "confirmed";
  const hasNotDeparted = new Date(departureTime).getTime() > Date.now();

  if (!isConfirmed || !hasNotDeparted) {
    return null;
  }

  const refundPercentage = getRefundPercentage(
    departureTime,
    cancellationTiers,
  );
  const estimatedRefund = (totalPrice * refundPercentage) / 100;

  async function cancelBooking() {
    const confirmed = window.confirm(
      `Cancel this booking?\n\nEstimated refund: ${estimatedRefund.toFixed(2)} ${currency} (${refundPercentage}%).`,
    );

    if (!confirmed) return;

    setIsCancelling(true);
    setMessage("");

    try {
      const result = await api.post<CancelResponse>(
        `/flight-bookings/${bookingId}/cancel`,
        {},
      );

      const finalPercentage = result.refundPercentage ?? refundPercentage;
      setMessage(
        `Cancellation submitted. Refund percentage: ${finalPercentage}%.`,
      );

      window.location.reload();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not cancel booking.",
      );
    } finally {
      setIsCancelling(false);
    }
  }

  return (
    <section className="space-y-3 rounded-xl border border-red-200 p-5">
      <h2 className="text-lg font-semibold">Cancel booking</h2>
      <p>
        Estimated refund:{" "}
        <strong>
          {estimatedRefund.toFixed(2)} {currency}
        </strong>{" "}
        ({refundPercentage}%)
      </p>
      <p className="text-sm text-gray-600">
        The backend calculates the final refund when you confirm.
      </p>

      <button
        type="button"
        onClick={cancelBooking}
        disabled={isCancelling}
        className="rounded-lg bg-red-700 px-4 py-2 text-white disabled:opacity-50"
      >
        {isCancelling ? "Cancelling…" : "Cancel booking"}
      </button>

      {message && <p role="status">{message}</p>}
    </section>
  );
}