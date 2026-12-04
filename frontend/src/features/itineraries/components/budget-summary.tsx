import type {
  BudgetBucket,
  ItineraryBudgetSummary,
} from "../types";

const budgetRows: Array<{ key: BudgetBucket; label: string }> = [
  { key: "food", label: "Food" },
  { key: "accommodation", label: "Accommodation" },
  { key: "in_city_transport", label: "In-city transport" },
  { key: "activities", label: "Activities" },
  { key: "intercity_transport", label: "Intercity transport" },
];

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
  }).format(amount);
}

export function BudgetSummary({
  summary,
}: {
  summary: ItineraryBudgetSummary;
}) {
  return (
    <section
      aria-labelledby="budget-summary-heading"
      className="rounded-card bg-tint-sage p-5"
    >
      <h2
        id="budget-summary-heading"
        className="text-title font-semibold text-ink"
      >
        Budget summary
      </h2>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-field bg-surface p-4">
          <p className="text-caption text-ink-muted">Planned total</p>
          <p className="mt-1 text-title font-semibold text-ink">
            {formatMoney(summary.grandTotal.planned, summary.currency)}
          </p>
        </div>

        <div className="rounded-field bg-surface p-4">
          <p className="text-caption text-ink-muted">Actual total</p>
          <p className="mt-1 text-title font-semibold text-ink">
            {formatMoney(summary.grandTotal.actual, summary.currency)}
          </p>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[28rem] text-left text-body">
          <thead>
            <tr className="border-b border-line text-caption text-ink-muted">
              <th scope="col" className="py-2 pr-4 font-medium">
                Category
              </th>
              <th scope="col" className="py-2 pr-4 font-medium">
                Planned
              </th>
              <th scope="col" className="py-2 font-medium">
                Actual
              </th>
            </tr>
          </thead>
          <tbody>
            {budgetRows.map(({ key, label }) => (
              <tr key={key} className="border-b border-line last:border-0">
                <th scope="row" className="py-2 pr-4 font-medium text-ink">
                  {label}
                </th>
                <td className="py-2 pr-4 tabular text-ink">
                  {formatMoney(summary.breakdown[key].planned, summary.currency)}
                </td>
                <td className="py-2 tabular text-ink">
                  {formatMoney(summary.breakdown[key].actual, summary.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {summary.exchangeRates.length > 0 ? (
        <div className="mt-5 border-t border-line pt-4">
          <h3 className="font-semibold text-ink">Exchange rates used</h3>

          {summary.ratesAsOf ? (
            <p className="mt-1 text-caption text-ink-muted">
              Rates as of{" "}
              {new Date(summary.ratesAsOf).toLocaleDateString()}
            </p>
          ) : null}

          <ul className="mt-2 flex flex-col gap-1 text-caption text-ink-muted">
            {summary.exchangeRates.map((rate) => (
              <li key={`${rate.from}-${rate.to}`}>
                1 {rate.from} = {rate.rate} {rate.to}
                {rate.stale ? " · Stale rate" : ""}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}