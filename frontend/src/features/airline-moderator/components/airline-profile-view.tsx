"use client";

import { useQuery } from "@tanstack/react-query";

import { QueryState } from "@/components/shared/states";
import { useAuth } from "@/features/auth/auth-provider";

import { getAirline } from "../api";
import { AirlineProfileForm } from "./airline-profile-form";

export function AirlineProfileView() {
  const { user } = useAuth();
  const airlineId = user?.airlineId ?? null;
  const airline = useQuery({
    queryKey: ["airline-moderator", "airline", airlineId],
    queryFn: () => getAirline(airlineId as string),
    enabled: !!airlineId,
  });

  if (!airlineId) {
    return <p className="text-body text-ink-muted">Your account is not linked to an airline. Ask an administrator to link it.</p>;
  }
  return <QueryState query={airline}>{(data) => <AirlineProfileForm key={`${data.name}-${data.code}`} airline={data} />}</QueryState>;
}