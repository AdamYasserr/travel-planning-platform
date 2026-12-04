"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { FormAlert } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/auth-provider";
import { errorMessage } from "@/lib/api/errors";

import { itinerariesApi } from "../api";

export function PublicItineraryActions({
  itineraryId,
}: {
  itineraryId: string;
}) {
  const { user, status } = useAuth();
  const router = useRouter();
  const [isCloning, setIsCloning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (status === "loading") {
    return null;
  }

  if (!user) {
    return (
      <Button asChild variant="secondary">
        <Link href="/login">Sign in to copy this itinerary</Link>
      </Button>
    );
  }

  async function cloneItinerary() {
    setError(null);
    setIsCloning(true);

    try {
      const copy = await itinerariesApi.clonePublic(itineraryId);
      router.push(`/itineraries/${copy._id}`);
      router.refresh();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setIsCloning(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-3">
      <FormAlert>{error}</FormAlert>
      <Button type="button" onClick={cloneItinerary} disabled={isCloning}>
        {isCloning ? "Copying itinerary…" : "Copy to my itineraries"}
      </Button>
    </div>
  );
}