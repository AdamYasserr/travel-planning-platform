"use client";

import { useQuery } from "@tanstack/react-query";

import { QueryState } from "@/components/shared/states";
import { useAuth } from "@/features/auth/auth-provider";

import { getBaggagePolicy, getCancellationPolicy } from "../api";
import { BaggagePolicyForm } from "./baggage-policy-form";
import { CancellationPolicyForm } from "./cancellation-policy-form";

export function PoliciesView() {
  const { user } = useAuth();
  const airlineId = user?.airlineId ?? null;

  const baggage = useQuery({
    queryKey: ["airline-moderator", "baggage-policy", airlineId],
    queryFn: () => getBaggagePolicy(airlineId as string),
    enabled: !!airlineId,
  });
  const cancellation = useQuery({
    queryKey: ["airline-moderator", "cancellation-policy", airlineId],
    queryFn: () => getCancellationPolicy(airlineId as string),
    enabled: !!airlineId,
  });

  if (!airlineId) {
    return <p className="text-body text-ink-muted">Your account is not linked to an airline. Ask an administrator to link it.</p>;
  }

  return (
    <div className="flex flex-col gap-8">
      <QueryState query={baggage}>
        {(data) => <BaggagePolicyForm key={JSON.stringify(data)} airlineId={airlineId} initial={data} />}
      </QueryState>
      <QueryState query={cancellation}>
        {(data) => <CancellationPolicyForm key={JSON.stringify(data)} airlineId={airlineId} initial={data} />}
      </QueryState>
    </div>
  );
}