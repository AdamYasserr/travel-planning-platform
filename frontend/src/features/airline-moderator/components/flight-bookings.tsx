"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { DownloadIcon } from "lucide-react";
import { toast } from "sonner";

import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { FormField } from "@/components/shared/form-field";
import { OptionSelect } from "@/components/shared/option-select";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState, QueryState } from "@/components/shared/states";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api/errors";
import { formatDateTime, formatInAirportTz } from "@/lib/dates";

import { downloadPassengerCsv, getFlight, getFlightBookings } from "../api";
import type { CabinSeats, FlightBookingRow } from "../types";
import { FlightStatusBadge } from "./flight-status-badge";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "Confirmed", label: "Confirmed" },
  { value: "Completed", label: "Completed" },
  { value: "Pending Payment", label: "Pending Payment" },
  { value: "Cancelled", label: "Cancelled" },
  { value: "Expired", label: "Expired" },
];

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const cabinColumns: DataTableColumn<CabinSeats>[] = [
  { key: "cabin", header: "Cabin", cell: (c) => c.cabinClass },
  { key: "total", header: "Total seats", numeric: true, cell: (c) => c.totalSeats },
  { key: "taken", header: "Booked or held", numeric: true, cell: (c) => c.totalSeats - c.availableSeats },
  { key: "left", header: "Seats remaining", numeric: true, cell: (c) => c.availableSeats },
];

const bookingColumns: DataTableColumn<FlightBookingRow>[] = [
  { key: "reference", header: "Reference", cell: (b) => <span className="font-semibold">{b.reference ?? "No reference yet"}</span> },
  {
    key: "passengers",
    header: "Passengers",
    cell: (b) => (
      <div className="flex flex-col">
        <span>{b.passengers.join(", ")}</span>
        <span className="text-caption text-ink-muted">
          {[
            b.passengerCounts.adults ? plural(b.passengerCounts.adults, "adult") : null,
            b.passengerCounts.children ? plural(b.passengerCounts.children, "child") : null,
            b.passengerCounts.infants ? plural(b.passengerCounts.infants, "infant") : null,
          ]
            .filter(Boolean)
            .join(", ")}
        </span>
      </div>
    ),
  },
  {
    key: "cabin",
    header: "Cabin",
    cell: (b) => (b.tripType === "round-trip" ? `${b.cabinClass} (${b.direction})` : b.cabinClass),
  },
  // Infants take no seat.
  { key: "seats", header: "Seats", numeric: true, cell: (b) => b.passengerCounts.adults + b.passengerCounts.children },
  { key: "status", header: "Status", cell: (b) => <StatusBadge status={b.status} /> },
  { key: "booked", header: "Booked", cell: (b) => <span className="tabular">{formatDateTime(b.bookedAt)}</span> },
];

/** FLT-29: who is booked on one flight, seats left per cabin, and the passenger CSV. */
export function FlightBookings({ id }: { id: string }) {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("all");
  const [downloading, setDownloading] = useState(false);

  const flight = useQuery({ queryKey: ["airline-moderator", "flight", id], queryFn: () => getFlight(id) });
  const bookings = useQuery({
    queryKey: ["airline-moderator", "flight-bookings", id, page, status],
    queryFn: () => getFlightBookings(id, page, status === "all" ? undefined : status),
    placeholderData: keepPreviousData,
  });

  const download = async () => {
    setDownloading(true);
    try {
      await downloadPassengerCsv(id);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {flight.data ? (
        <section className="flex flex-wrap items-center gap-4 rounded-card bg-tint-sage p-6">
          <div className="flex flex-col gap-1">
            <p className="text-title font-semibold text-ink">
              {flight.data.flightNumber} · {flight.data.departure.airport.iata_code} → {flight.data.arrival.airport.iata_code}
            </p>
            <p className="tabular text-body text-ink-muted">
              {formatInAirportTz(flight.data.departure.utc, flight.data.departure.timeZone, { withZone: true })}
            </p>
          </div>
          <FlightStatusBadge status={flight.data.status} />
        </section>
      ) : null}

      <QueryState query={bookings}>
        {(data) => (
          <>
            <section className="flex flex-col gap-3">
              <h2 className="text-title font-semibold text-ink">Seats by cabin</h2>
              <DataTable
                caption="Seats remaining in each cabin"
                rows={data.cabins}
                getRowId={(c) => c.cabinClass}
                columns={cabinColumns}
                empty={<EmptyState title="No cabins on this flight" description="Seat counts appear here once cabins exist." />}
              />
            </section>

            <section className="flex flex-col gap-4">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 className="text-title font-semibold text-ink">Bookings</h2>
                <div className="flex flex-wrap items-end gap-3">
                  <FormField id="status-filter" label="Status" className="min-w-52">
                    <OptionSelect
                      value={status}
                      options={STATUS_OPTIONS}
                      onValueChange={(value) => {
                        setStatus(value);
                        setPage(1);
                      }}
                    />
                  </FormField>
                  <Button variant="secondary" onClick={() => void download()} disabled={downloading} aria-busy={downloading}>
                    <DownloadIcon aria-hidden />
                    {downloading ? "Preparing…" : "Download passenger list (CSV)"}
                  </Button>
                </div>
              </div>
              <p className="text-caption text-ink-muted">
                The CSV lists every passenger of Confirmed and Completed bookings, whichever status is selected here.
              </p>
              <DataTable
                caption="Bookings on this flight"
                rows={data.items}
                getRowId={(b) => `${b.bookingId}-${b.direction}`}
                columns={bookingColumns}
                empty={
                  <EmptyState
                    title={status === "all" ? "No bookings yet" : "No bookings with this status"}
                    description={status === "all" ? "Bookings appear here as passengers book this flight." : "Try another status."}
                  />
                }
              />
              <Pagination page={data.page} pages={data.pages} onPageChange={setPage} />
            </section>
          </>
        )}
      </QueryState>
    </div>
  );
}