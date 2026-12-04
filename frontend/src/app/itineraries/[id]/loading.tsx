import { LoadingState } from "@/components/shared/states";
import { PageHeader } from "@/components/shared/page-header";

export default function ItineraryLoading() {
  return (
    <main className="mx-auto w-full max-w-content px-4 py-10">
      <PageHeader
        title="Itinerary"
        back={{ href: "/itineraries", label: "Back to my itineraries" }}
      />
      <LoadingState rows={5} label="Loading itinerary" />
    </main>
  );
}