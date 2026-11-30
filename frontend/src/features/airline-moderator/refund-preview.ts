import type { CancellationTier } from "./types";

/**
 * Which tier applies when a passenger cancels `daysBefore` days before departure:
 * the tier with the highest threshold that does not exceed the days left; none means 0%.
 * Preview only; the backend decides the real refund.
 */
export function previewRefund(tiers: CancellationTier[], daysBefore: number): { percentage: number; tier: CancellationTier | null } {
  const applicable = tiers
    .filter((t) => t.daysBeforeDeparture <= daysBefore)
    .sort((a, b) => b.daysBeforeDeparture - a.daysBeforeDeparture)[0];
  return applicable ? { percentage: applicable.refundPercentage, tier: applicable } : { percentage: 0, tier: null };
}