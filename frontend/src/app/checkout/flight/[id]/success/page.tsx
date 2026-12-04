import { notFound } from "next/navigation";

import { requireUser } from "@/features/auth/server";
import { FlightPaymentResult } from "@/features/flights/components/flight-payment-result";

export default async function FlightPaymentSuccessPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ paymentId?: string | string[] }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const paymentId = Array.isArray(query.paymentId)
    ? query.paymentId[0]
    : query.paymentId;

  await requireUser(`/checkout/flight/${id}/success`);

  if (!paymentId) notFound();

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8">
      <FlightPaymentResult bookingId={id} paymentId={paymentId} />
    </main>
  );
}