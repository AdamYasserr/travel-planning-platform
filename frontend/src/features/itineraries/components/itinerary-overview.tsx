import Link from "next/link";

import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/dates";

import { AddItineraryDayForm } from "./add-itinerary-day-form";
import { BudgetEntryForm } from "./budget-entry-form";
import { BudgetEntryItem } from "./budget-entry-item";
import { BudgetSummary } from "./budget-summary";
import { DayOrderControls } from "./day-order-controls";
import { EditItineraryDayForm } from "./edit-itinerary-day-form";
import { ItineraryActivityForm } from "./itinerary-activity-form";
import { ItineraryActivityItem } from "./itinerary-activity-item";
import { ItineraryCurrencySwitcher } from "./itinerary-currency-switcher";
import { TransportCostForm } from "./transport-cost-form";
import { TransportCostItem } from "./transport-cost-item";
import type { ItineraryDetail } from "../types";

export function ItineraryOverview({
  itinerary,
}: {
  itinerary: ItineraryDetail;
}) {
  const dayIds = itinerary.days.map((day) => day._id);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <ItineraryCurrencySwitcher
          itineraryId={itinerary._id}
          currency={itinerary.budgetSummary.currency}
        />
        <div className="mt-4">
          <BudgetSummary summary={itinerary.budgetSummary} />
        </div>
      </div>

      <section aria-labelledby="city-groups-heading">
        <h2
          id="city-groups-heading"
          className="mb-4 text-title font-semibold text-ink"
        >
          City groups
        </h2>

        {itinerary.cityGroups.length === 0 ? (
          <p className="rounded-card bg-tint-sage p-5 text-body text-ink-muted">
            Add a day to see your city groups.
          </p>
        ) : (
          <ul className="grid gap-4">
            {itinerary.cityGroups.map((group, index) => (
              <li
                key={`${group.cityId}-${group.startDate}-${index}`}
                className="rounded-card bg-tint-sage p-5"
              >
                <h3 className="text-title font-semibold text-ink">
                  {group.cityId}
                </h3>
                <p className="mt-1 text-body text-ink-muted">
                  {group.dayCount} {group.dayCount === 1 ? "day" : "days"} ·{" "}
                  {formatDate(group.startDate)} – {formatDate(group.endDate)}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Button asChild variant="secondary">
                    <Link
                      href={`/itineraries/${itinerary._id}/hotels?group=${index + 1}`}
                    >
                      Find hotels
                    </Link>
                  </Button>
                  <Button asChild variant="secondary">
                    <Link
                      href={`/itineraries/${itinerary._id}/flights?group=${index + 1}`}
                    >
                      Find flights
                    </Link>
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="transport-costs-heading">
        <h2
          id="transport-costs-heading"
          className="mb-4 text-title font-semibold text-ink"
        >
          Intercity transport costs
        </h2>

        {itinerary.transportCosts.length === 0 ? (
          <p className="text-body text-ink-muted">
            No intercity transport costs yet.
          </p>
        ) : (
          <ul className="mb-4 flex flex-col gap-2">
            {itinerary.transportCosts.map((cost) => (
              <TransportCostItem
                key={cost._id}
                cost={cost}
                days={itinerary.days}
              />
            ))}
          </ul>
        )}

        <TransportCostForm
          itineraryId={itinerary._id}
          days={itinerary.days}
          defaultCurrency={itinerary.displayCurrency}
        />
      </section>

      <section aria-labelledby="days-heading">
        <h2 id="days-heading" className="mb-4 text-title font-semibold text-ink">
          Days
        </h2>

        <AddItineraryDayForm
          itineraryId={itinerary._id}
          dayCount={itinerary.days.length}
        />

        {itinerary.days.length === 0 ? (
          <p className="mt-4 rounded-card bg-tint-sand p-5 text-body text-ink-muted">
            This itinerary has no days yet.
          </p>
        ) : (
          <ol className="mt-4 flex flex-col gap-4">
            {itinerary.days.map((day, index) => (
              <li key={day._id} className="rounded-card bg-surface p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-title font-semibold text-ink">
                      Day {day.dayNumber} · {day.cityId}
                    </h3>
                    <time
                      dateTime={day.date}
                      className="text-caption tabular text-ink-muted"
                    >
                      {formatDate(day.date)}
                    </time>
                  </div>

                  <DayOrderControls
                    itineraryId={itinerary._id}
                    dayIds={dayIds}
                    index={index}
                  />
                </div>

                {day.notes ? (
                  <p className="mt-3 text-body text-ink-muted">{day.notes}</p>
                ) : null}

                <EditItineraryDayForm
                  itineraryId={itinerary._id}
                  dayId={day._id}
                  cityId={day.cityId}
                  notes={day.notes}
                />

                {day.activities.length > 0 ? (
                  <ul className="mt-4 flex flex-col gap-2">
                    {day.activities.map((activity) => (
                      <li key={activity._id}>
                        <ItineraryActivityItem activity={activity} />
                      </li>
                    ))}
                  </ul>
                ) : null}

                <ItineraryActivityForm
                  itineraryId={itinerary._id}
                  dayId={day._id}
                />

                <div className="mt-6">
                  <h4 className="mb-3 font-semibold text-ink">
                    Budget entries
                  </h4>

                  {day.budgets.length === 0 ? (
                    <p className="text-body text-ink-muted">
                      No budget entries yet.
                    </p>
                  ) : (
                    <ul className="flex flex-col gap-2">
                      {day.budgets.map((entry) => (
                        <BudgetEntryItem key={entry._id} entry={entry} />
                      ))}
                    </ul>
                  )}
                </div>

                <BudgetEntryForm
                  itineraryId={itinerary._id}
                  dayId={day._id}
                  defaultCurrency={itinerary.displayCurrency}
                />
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}