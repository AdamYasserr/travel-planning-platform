"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ErrorState, LoadingState } from "@/components/shared/states";
import { errorMessage, isApiError } from "@/lib/api/errors";
import { hotelsApi } from "../api";
import type { Review } from "../types";

// Temporary lookup: backend public reviews omit bookingId and there is no owner review GET.
// Store only the review ID, scoped to the signed-in account and reservation; never store credentials.
function readId(key: string) { try { return localStorage.getItem(key); } catch { return null; } }
function saveId(key: string, id: string | null) { try { if (id) localStorage.setItem(key, id); else localStorage.removeItem(key); } catch { /* current session still works */ } }

export function HotelReviewForm({ bookingId, hotelId, userId }: { bookingId: string; hotelId: string; userId: string }) {
  const router = useRouter();
  const client = useQueryClient();
  const key = `wayfare:hotel-review:${userId}:${bookingId}`;
  const queryKey = ["own-hotel-review", userId, bookingId] as const;
  const existing = useQuery({ queryKey, staleTime: 60_000, queryFn: async (): Promise<Review | null> => {
    const id = readId(key);
    if (!id) return null;
    let page = 1;
    while (true) {
      const result = await hotelsApi.reviews(hotelId, page);
      const match = result.items.find(review => review.id === id);
      if (match) return match;
      if (page >= result.pages) return null;
      page++;
    }
  } });
  const [notice, setNotice] = useState("");
  const onSaved = (review: Review | null) => {
    saveId(key, review?.id ?? null);
    client.setQueryData(queryKey, review);
    setNotice(review ? "Review saved." : "Review deleted.");
    router.refresh();
  };
  return <section className="space-y-4 rounded-card bg-card p-5">
    <h2 className="text-title font-semibold">Review your stay</h2>
    {existing.isPending ? <LoadingState label="Loading review" /> : existing.isError ? <ErrorState error={existing.error} onRetry={() => { void existing.refetch(); }} /> : <ReviewEditor key={existing.data ? `${existing.data.id}-${existing.data.updatedAt}` : "new"} bookingId={bookingId} review={existing.data ?? null} onSaved={onSaved} />}
    {notice && <p role="status">{notice}</p>}
  </section>;
}

function ReviewEditor({ bookingId, review, onSaved }: { bookingId: string; review: Review | null; onSaved: (review: Review | null) => void }) {
  const [rating, setRating] = useState(review?.rating ?? 0);
  const [comment, setComment] = useState(review?.comment ?? "");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(""); setFields({});
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) { setFields({ rating: "Choose a rating from 1 to 5." }); return; }
    if (comment.length > 1000) { setFields({ comment: "Use at most 1000 characters." }); return; }
    setPending(true);
    try {
      const input = { rating, comment: comment.trim() };
      const saved = review ? await hotelsApi.updateReview(review.id, input) : await hotelsApi.createReview(bookingId, input);
      onSaved(saved);
    } catch (err) {
      setError(errorMessage(err));
      if (isApiError(err)) {
        setFields(Object.fromEntries(err.fieldErrors.map(field => [field.field, field.messages.join(". ")])));
        if (err.status === 409 && !review) setError(`${errorMessage(err)} If you reviewed this stay on another device, the current backend cannot retrieve that review by reservation.`);
      }
    } finally { setPending(false); }
  };
  return <div className="space-y-4">
    <form onSubmit={submit} className="space-y-4">
      <fieldset disabled={pending} className="space-y-2"><legend className="font-semibold">Rating (required)</legend><div className="flex flex-wrap gap-2">{[1,2,3,4,5].map(value => <label key={value} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-field bg-tint-sage px-3"><input type="radio" name="rating" value={value} checked={rating === value} onChange={() => setRating(value)} />{value} ★</label>)}</div>{fields.rating && <p role="alert">{fields.rating}</p>}</fieldset>
      <label className="block space-y-2"><span>Review (optional)</span><Textarea value={comment} maxLength={1000} onChange={event => setComment(event.target.value)} disabled={pending} /></label>
      <p className="text-ink-muted">{comment.length}/1000 characters</p>{fields.comment && <p role="alert">{fields.comment}</p>}
      {error && <p role="alert" className="text-warning-ink">{error}</p>}
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : review ? "Save changes" : "Submit review"}</Button>
    </form>
    {review && <ConfirmDialog title="Delete this review?" description="Your rating and comment will be removed." confirmLabel="Delete review" onConfirm={async () => { await hotelsApi.deleteReview(review.id); onSaved(null); }} trigger={<Button variant="destructive" disabled={pending}>Delete review</Button>} />}
  </div>;
}
