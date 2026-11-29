import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface DataTableColumn<T> {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  /** Right-align numbers and money (also turns on tabular numerals). */
  numeric?: boolean;
  className?: string;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  getRowId: (row: T) => string;
  /** Read by screen readers: "Your flight bookings". */
  caption: string;
  /** Rendered instead of the table when rows is empty (pass an EmptyState). */
  empty?: ReactNode;
  className?: string;
}

/**
 * Table on tablet/desktop, stacked label/value cards on phones. Tinted rows, no outlines.
 * Pair with <Pagination> under it (page size 10).
 */
export function DataTable<T>({ columns, rows, getRowId, caption, empty, className }: DataTableProps<T>) {
  if (rows.length === 0 && empty) return <>{empty}</>;

  return (
    <div className={className}>
      <table className="hidden w-full border-separate border-spacing-y-2 text-body md:table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  "px-4 pb-1 text-left text-caption font-semibold text-ink-muted",
                  column.numeric && "text-right",
                  column.className,
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={getRowId(row)} className="bg-surface">
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={cn(
                    "px-4 py-3 align-middle first:rounded-l-field last:rounded-r-field",
                    column.numeric && "tabular text-right",
                    column.className,
                  )}
                >
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="flex flex-col gap-2 md:hidden" aria-label={caption}>
        {rows.map((row) => (
          <li key={getRowId(row)} className="rounded-card bg-surface p-4">
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
              {columns.map((column) => (
                <div key={column.key} className="contents">
                  <dt className="text-caption text-ink-muted">{column.header}</dt>
                  <dd className={cn("text-body text-ink", column.numeric && "tabular")}>{column.cell(row)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}
