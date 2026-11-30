"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useAuth } from "@/features/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api/client";
import { errorMessage } from "@/lib/api/errors";

// Temporary feature-local substitute for P6's shared ReportButton.
export function HotelReviewReport({ reviewId }: { reviewId: string }) {
  const { status } = useAuth();
  const path = usePathname();
  const search = useSearchParams();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError("");
    if (!reason.trim()) { setError("Enter a reason for reporting this review."); return; }
    setPending(true);
    try { await api.post("/reports", { targetType: "review", targetId: reviewId, reason: reason.trim() }); setSent(true); setOpen(false); }
    catch (err) { setError(errorMessage(err)); }
    finally { setPending(false); }
  };
  if (status === "loading") return null;
  if (status === "guest") return <Link className="underline" href={`/login?next=${encodeURIComponent(`${path}${search.size ? `?${search}` : ""}#reviews`)}`}>Log in to report review</Link>;
  if (sent) return <p role="status">Report submitted.</p>;
  return <div className="space-y-2"><Button variant="outline" onClick={() => setOpen(value => !value)} disabled={pending}>{open ? "Close report" : "Report review"}</Button>{open && <form className="space-y-2" onSubmit={submit}><label className="block space-y-2"><span>Reason for reporting</span><Textarea value={reason} onChange={event => setReason(event.target.value)} required disabled={pending} /></label>{error && <p role="alert">{error}</p>}<Button type="submit" disabled={pending}>{pending ? "Submitting…" : "Submit report"}</Button></form>}</div>;
}
