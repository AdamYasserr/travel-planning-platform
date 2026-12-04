"use client";

import { useEffect, useState } from "react";
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";

import { errorMessage } from "@/lib/api/errors";
import {
  createFlightPayment,
  type FlightPayment,
} from "../booking-api";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

function StripePaymentForm({
  bookingId,
  payment,
}: {
  bookingId: string;
  payment: FlightPayment;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function submitPayment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!stripe || !elements) return;

    setIsSubmitting(true);
    setError("");

    const returnUrl = new URL(
      `/checkout/flight/${bookingId}/success`,
      window.location.origin,
    );
    returnUrl.searchParams.set("paymentId", payment.paymentId);

    const { error: stripeError } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: returnUrl.toString() },
      redirect: "if_required",
    });

    if (stripeError) {
      setError(stripeError.message ?? "Payment could not be completed.");
      setIsSubmitting(false);
      return;
    }

    // For payments that don't need a redirect, continue to the status page.
    window.location.assign(returnUrl.toString());
  }

  return (
    <form onSubmit={submitPayment} className="space-y-5">
      <PaymentElement />

      {error && (
        <p role="alert" className="rounded-card bg-warning-tint p-4 text-warning-ink">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={!stripe || !elements || isSubmitting}
        className="rounded-pill bg-action px-5 py-3 font-semibold text-on-action disabled:opacity-50"
      >
        {isSubmitting ? "Processing payment…" : "Pay securely"}
      </button>
    </form>
  );
}

export function FlightPaymentForm({ bookingId }: { bookingId: string }) {
  const [payment, setPayment] = useState<FlightPayment | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    createFlightPayment(bookingId)
      .then((result) => {
        if (active) setPayment(result);
      })
      .catch((reason: unknown) => {
        if (active) setError(errorMessage(reason));
      });

    return () => {
      active = false;
    };
  }, [bookingId]);

  if (!publishableKey) {
    return <p role="alert">Stripe publishable key is missing from frontend/.env.local.</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  if (!payment) {
    return <p role="status">Preparing secure payment…</p>;
  }

  if (!payment.clientSecret) {
    return <p role="alert">Stripe did not return a payment session. Please try again.</p>;
  }

  return (
    <section className="space-y-4 rounded-card bg-surface p-5">
      <h2 className="text-xl font-semibold">Payment</h2>
      <p className="font-semibold">
        Amount:{" "}
        {new Intl.NumberFormat(undefined, {
          style: "currency",
          currency: payment.currency,
        }).format(payment.amount)}
      </p>

      <Elements
        stripe={stripePromise}
        options={{ clientSecret: payment.clientSecret }}
      >
        <StripePaymentForm bookingId={bookingId} payment={payment} />
      </Elements>
    </section>
  );
}