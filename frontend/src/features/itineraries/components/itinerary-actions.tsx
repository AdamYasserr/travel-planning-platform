"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { FormAlert } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api/errors";

import { itinerariesApi } from "../api";
import type { ItineraryVisibility } from "../types";

export function ItineraryActions({
  itineraryId,
  title,
  visibility,
}: {
  itineraryId: string;
  title: string;
  visibility: ItineraryVisibility;
}) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggleVisibility() {
    const nextVisibility = visibility === "public" ? "private" : "public";
    setError(null);
    setIsSaving(true);

    try {
      await itinerariesApi.update(itineraryId, {
        visibility: nextVisibility,
      });
      router.refresh();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteItinerary() {
    setError(null);
    setIsSaving(true);

    try {
      await itinerariesApi.remove(itineraryId);
      router.push("/itineraries");
      router.refresh();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <FormAlert>{error}</FormAlert>

      <div className="flex flex-wrap items-center gap-3">
        <p className="text-body text-ink-muted">
          Currently {visibility}
        </p>

        <Button
          type="button"
          variant="secondary"
          onClick={toggleVisibility}
          disabled={isSaving}
        >
          {isSaving
            ? "Saving…"
            : visibility === "public"
              ? "Make private"
              : "Make public"}
        </Button>

        <ConfirmDialog
          title={`Delete “${title}”?`}
          description="This will permanently delete the itinerary and its days, activities, budget entries, and transport costs."
          confirmLabel="Delete itinerary"
          cancelLabel="Keep itinerary"
          onConfirm={deleteItinerary}
          trigger={
            <Button type="button" variant="outline" disabled={isSaving}>
              Delete itinerary
            </Button>
          }
        />
      </div>
    </div>
  );
}