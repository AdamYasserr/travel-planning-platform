import { FlightSearchForm } from "@/features/flights/components/flight-search-form";

function dateInputValue(value: string): string {
  return value.slice(0, 10);
}

export function ItineraryFlightSearch({
  firstDayCityId,
  tripStartDate,
  tripEndDate,
}: {
  firstDayCityId: string;
  tripStartDate: string;
  tripEndDate: string;
}) {
  return (
    <section className="space-y-4 rounded-card bg-tint-sand p-5">
      <div>
        <h2 className="text-xl font-semibold">Find flights for this trip</h2>
        <p className="text-sm text-ink-muted">
          Arrival airports are limited to the city of the itinerary’s first day.
          Dates are prefilled from the trip.
        </p>
      </div>

      <FlightSearchForm
        destinationCityId={firstDayCityId}
        initialQuery={{
          departureDate: dateInputValue(tripStartDate),
          returnDate: dateInputValue(tripEndDate),
          adults: 1,
        }}
      />
    </section>
  );
}