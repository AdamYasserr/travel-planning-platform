import { LoadingState } from "@/components/shared/states";
import { PageHeader } from "@/components/shared/page-header";

export default function ItinerariesLoading() {
  return (
    <main className="mx-auto w-full max-w-content px-4 py-10">
      <PageHeader title="My itineraries" description="Plan your trips, one day at a time." />
      <LoadingState rows={4} label="Loading your itineraries" />
    </main>
  );
}