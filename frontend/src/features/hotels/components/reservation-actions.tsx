"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ErrorState, LoadingState } from "@/components/shared/states";
import { Button, buttonVariants } from "@/components/ui/button";
import { api } from "@/lib/api/client";
import { formatMoney } from "@/lib/money";
import type { HotelBooking } from "../types";

interface CancellationResponse { booking: HotelBooking; refundPercentage: number; refundStatus: string | null; refundId: string | null }
interface Refund { id: string; bookingId: string; bookingType: string; status: string; percentage: number; amountMinor: number; currency: string }

// Temporary hotel-only preview until P4's shared computeRefund and RefundStatus are available.
export function ReservationActions({ booking, refundId }: { booking: HotelBooking; refundId?: string }) {
  const router = useRouter();
  const [result, setResult] = useState<CancellationResponse | null>(null);
  const current = result?.booking ?? booking;
  const activeRefund = result ? result.refundId : refundId;
  const refund = useQuery({ queryKey: ["hotel-refund", activeRefund], enabled: Boolean(activeRefund), queryFn: () => api.get<Refund>(`/refunds/${encodeURIComponent(activeRefund ?? "")}`) });
  const today = new Date().toISOString().slice(0, 10);
  const checkIn = current.checkInDate.slice(0, 10);
  const remaining = Math.floor((Date.parse(checkIn) - Date.parse(today)) / 86_400_000);
  const pending = current.status === "Pending Payment" && Boolean(current.holdExpiresAt && Date.parse(current.holdExpiresAt) > Date.now());
  const confirmed = current.status === "Confirmed" && checkIn > today;
  const percent = confirmed ? [...(current.cancellationTiers ?? [])].sort((a, b) => b.daysBeforeCheckIn - a.daysBeforeCheckIn).find((tier) => remaining >= tier.daysBeforeCheckIn)?.refundPercentage ?? 0 : 0;
  const cancel = async () => {
    const response = await api.post<CancellationResponse>(`/hotel-bookings/${encodeURIComponent(current._id)}/cancel`);
    setResult(response);
    if (response.refundId) router.replace(`/bookings/hotels/${encodeURIComponent(current._id)}?${new URLSearchParams({ refundId: response.refundId })}`);
    router.refresh();
  };
  return <section className="space-y-4 rounded-card bg-card p-5">
    <h2 className="text-title font-semibold">Cancellation and refund</h2>
    {(current.cancellationTiers ?? []).length > 0 && <ul className="space-y-1">{current.cancellationTiers.map((tier, index) => <li key={index}>{tier.daysBeforeCheckIn} days or more before check-in: {tier.refundPercentage}% refund</li>)}</ul>}
    {pending && <Link href={`/checkout/hotel/${encodeURIComponent(current._id)}`} className={buttonVariants()}>Continue to checkout</Link>}
    {(confirmed || pending) && <>
      <p>{pending ? "Release the unpaid hold. No payment refund is expected." : `Estimated refund: ${formatMoney(current.totalPrice * percent / 100, current.currency)} (${percent}%). The backend determines the final refund.`}</p>
      <ConfirmDialog title="Cancel the entire reservation?" description={pending ? "All selected rooms will be released." : `All rooms will be cancelled. Estimated refund: ${formatMoney(current.totalPrice * percent / 100, current.currency)}.`} confirmLabel="Cancel reservation" cancelLabel="Keep reservation" onConfirm={cancel} trigger={<Button variant="destructive">Cancel reservation</Button>} />
    </>}
    {result && <p role="status">Reservation status: {result.booking.status}. Refund status: {result.refundStatus ?? "No refund issued"}.</p>}
    {activeRefund && (refund.isPending ? <LoadingState label="Loading refund" /> : refund.isError ? <ErrorState error={refund.error} onRetry={() => { void refund.refetch(); }} /> : refund.data?.bookingId === current._id && refund.data.bookingType.toLowerCase() === "hotel" ? <div className="space-y-2 rounded-card bg-tint-sage p-4"><p>Refund status: {refund.data.status}</p><p>Refund percentage: {refund.data.percentage}%</p><Button variant="outline" onClick={() => { void refund.refetch(); }}>Refresh refund status</Button></div> : <p role="alert">Refund information does not match this reservation.</p>)}
    {!activeRefund && !result && current.status === "Cancelled" && <p>Refund details are unavailable from this booking record.</p>}
    {!pending && !confirmed && !result && current.status !== "Cancelled" && <p>This reservation is not eligible for cancellation.</p>}
  </section>;
}
