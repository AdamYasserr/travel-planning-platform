"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, Trash2 } from "lucide-react";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api/errors";

import { itinerariesApi } from "../api";

interface DayOrderControlsProps {
  itineraryId: string;
  dayIds: string[];
  index: number;
}

export function DayOrderControls({
  itineraryId,
  dayIds,
  index,
}: DayOrderControlsProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function moveDay(direction: -1 | 1) {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= dayIds.length || isSaving) return;

    const nextDayIds = [...dayIds];
    [nextDayIds[index], nextDayIds[nextIndex]] = [
      nextDayIds[nextIndex],
      nextDayIds[index],
    ];

    setError(null);
    setIsSaving(true);

    try {
      await itinerariesApi.reorderDays(itineraryId, nextDayIds);
      router.refresh();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteDay() {
    await itinerariesApi.deleteDay(itineraryId, dayIds[index]);
    router.refresh();
  }

  return (
    <div className="flex flex-col items-end gap-1" aria-busy={isSaving}>
      <div className="flex gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Move day ${index + 1} up`}
          disabled={index === 0 || isSaving}
          onClick={() => void moveDay(-1)}
        >
          <ChevronUp aria-hidden />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Move day ${index + 1} down`}
          disabled={index === dayIds.length - 1 || isSaving}
          onClick={() => void moveDay(1)}
        >
          <ChevronDown aria-hidden />
        </Button>

        <ConfirmDialog
          title={`Delete day ${index + 1}?`}
          description="This also deletes the day’s activities, budget entries, and transport costs. The remaining days will be renumbered."
          confirmLabel="Delete day"
          cancelLabel="Keep day"
          onConfirm={deleteDay}
          trigger={
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Delete day ${index + 1}`}
              disabled={isSaving}
            >
              <Trash2 aria-hidden />
            </Button>
          }
        />
      </div>

      {error ? (
        <p role="alert" className="max-w-prose text-caption text-warning-ink">
          {error}
        </p>
      ) : null}
    </div>
  );
}