"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/auth-provider";
import { formatInAirportTz } from "@/lib/dates";
import { formatMoney } from "@/lib/money";

import { cancelFlight, getFlight, getFlightBookingCount } from "../api";
import type { FlightCabin } from "../types";
import { EditFlightForm } from "./edit-flight-form";
import { FlightStatusBadge } from "./flight-status-badge";

const cabinColumns: DataTableColumn<FlightCabin>[] = [
  { key: "cabin", header: "Cabin", cell: (c) => c.cabinClass },
  { key: "price", header: "Price", numeric: true, cell: (c) => formatMoney(c.price, c.currency) },
  { key: "total", header: "Seats", numeric: true, cell: (c) => c.totalSeats },
  { key: "left", header: "Seats left", numeric: true, cell: (c) => c.seatsRemaining },
  { key: "bags", header: "Free bags", numeric: true, cell: (c) => c.baggage.freeBags },
  { key: "kg", header: "Max kg per bag", numeric: true, cell: (c) => c.baggage.maxWeightPerBagKg },
];

/** FLT-05 / FLT-06 / FLT-30: one flight, its edit form, cabins and cancel. */
export function FlightEditor({ id }: { id: string }) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const flight = useQuery({ queryKey: ["airline-moderator", "flight", id], queryFn: () => getFlight(id) });
  const bookings = useQuery({
    queryKey: ["airline-moderator", "flight-bookings-count", id],
    queryFn: () => getFlightBookingCount(id),
    retry: false,
  });

  const reload = () => {
    void queryClient.invalidateQueries({ queryKey: ["airline-moderator", "flight", id] });
    void queryClient.invalidateQueries({ queryKey: ["airline-moderator", "flight-bookings-count", id] });
  };

  if (flight.isPending || bookings.isPending) return <LoadingState label="Loading flight" />;
  if (flight.error || !flight.data) return <ErrorState error={flight.error} onRetry={() => void flight.refetch()} />;

  const data = flight.data;

  if (data.airline && user?.airlineId && data.airline.id !== user.airlineId) {
    return (
      <ErrorState
        title="This flight belongs to another airline"
        error={new Error("You can only manage flights of your own airline.")}
      />
    );
  }

  const departed = new Date(data.departure.utc) <= new Date();
  const editable = data.status === "Scheduled" && !departed;
  // If the bookings could not be counted, stay safe and keep the airports locked.
  const bookingCount = bookings.error ? null : (bookings.data ?? 0);
  const airportsLocked = bookingCount === null || bookingCount > 0;

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-wrap items-center gap-4 rounded-card bg-tint-sage p-6">
        <div className="flex flex-col gap-1">
          <p className="text-title font-semibold text-ink">
            {data.flightNumber} · {data.departure.airport.iata_code} → {data.arrival.airport.iata_code}
          </p>
          <p className="tabular text-body text-ink-muted">
            {formatInAirportTz(data.departure.utc, data.departure.timeZone, { withZone: true })} →{" "}
            {formatInAirportTz(data.arrival.utc, data.arrival.timeZone, { withZone: true })}
          </p>
        </div>
        <FlightStatusBadge status={data.status} />
      </section>

      <EditFlightForm
        key={`${data.flightNumber}-${data.departure.utc}-${data.arrival.utc}`}
        flight={data}
        airportsLocked={airportsLocked}
        editable={editable}
        onSaved={reload}
      />

      <section className="flex flex-col gap-3">
        <h2 className="text-title font-semibold text-ink">Cabins</h2>
        <p className="text-caption text-ink-muted">
          Price changes never affect existing bookings, and seat counts cannot go below booked and held seats.
        </p>
        <DataTable
          caption="Cabins on this flight"
          rows={data.cabins}
          getRowId={(c) => c.id}
          columns={cabinColumns}
          empty={<EmptyState title="No cabins yet" description="Add at least one cabin so passengers can book this flight." />}
        />
        {/* TODO(backend gap): no endpoint to add, edit or delete cabins, so cabins are read-only for now. */}
        <p className="text-caption text-ink-muted">Adding and editing cabins is coming once the backend exposes it.</p>
      </section>

      <section className="flex flex-col gap-3 rounded-card bg-warning-tint p-6">
        <h2 className="text-title font-semibold text-warning-ink">Cancel this flight</h2>
        <p className="text-body text-warning-ink">
          Confirmed bookings are cancelled with a 100% refund and passengers are notified. Unpaid holds expire. This cannot be undone.
        </p>
        <div>
          <ConfirmDialog
            title={`Cancel flight ${data.flightNumber}?`}
            description="Every confirmed booking is cancelled with a 100% refund and every passenger is notified. This can't be undone."
            confirmLabel="Cancel flight"
            cancelLabel="Keep flight"
            onConfirm={async () => {
              const result = await cancelFlight(data.id);
              toast.success(
                `Flight cancelled. ${result.cancelledBookings} booking${result.cancelledBookings === 1 ? "" : "s"} refunded.`,
              );
              reload();
            }}
            trigger={
              <Button variant="destructive" disabled={!editable}>
                Cancel flight
              </Button>
            }
          />
        </div>
        {!editable ? (
          <p className="text-caption text-warning-ink">
            Only Scheduled flights that have not departed can be cancelled. This one is {data.status.toLowerCase()}.
          </p>
        ) : null}
      </section>
    </div>
  );
}