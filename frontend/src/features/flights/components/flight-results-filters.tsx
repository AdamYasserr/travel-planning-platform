"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import type { FlightSearchQuery } from "../types";

export function FlightResultsFilters({
  query,
}: {
  query: FlightSearchQuery;
}) {
  const router = useRouter();
  const [minPrice, setMinPrice] = useState(query.minPrice?.toString() ?? "");
  const [maxPrice, setMaxPrice] = useState(query.maxPrice?.toString() ?? "");
  const [sortBy, setSortBy] = useState(query.sortBy ?? "");
  const [order, setOrder] = useState(query.order ?? "asc");
  const [error, setError] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const min = minPrice.trim() ? Number(minPrice) : undefined;
    const max = maxPrice.trim() ? Number(maxPrice) : undefined;

    if (
      (min !== undefined && (!Number.isFinite(min) || min < 0)) ||
      (max !== undefined && (!Number.isFinite(max) || max < 0))
    ) {
      setError("Enter valid prices of zero or more.");
      return;
    }

    if (min !== undefined && max !== undefined && min > max) {
      setError("Minimum price must be less than or equal to maximum price.");
      return;
    }

    const params = new URLSearchParams();

    // Keep the existing route, date, passenger, and cabin search values.
    for (const [key, value] of Object.entries(query)) {
      if (
        value !== undefined &&
        key !== "minPrice" &&
        key !== "maxPrice" &&
        key !== "sortBy" &&
        key !== "order" &&
        key !== "page"
      ) {
        params.set(key, String(value));
      }
    }

    if (min !== undefined) params.set("minPrice", String(min));
    if (max !== undefined) params.set("maxPrice", String(max));
    if (sortBy) {
      params.set("sortBy", sortBy);
      params.set("order", order);
    }

    params.set("page", "1");
    router.push(`/flights?${params.toString()}`);
  }

  return (
    <form
      onSubmit={onSubmit}
      className="grid gap-4 rounded-card bg-tint-sand p-5 sm:grid-cols-2 lg:grid-cols-5"
    >
      <label className="space-y-2">
        <span className="block font-medium">Minimum price</span>
        <input
          type="number"
          min="0"
          step="0.01"
          value={minPrice}
          onChange={(event) => setMinPrice(event.target.value)}
          className="h-touch w-full rounded-field bg-page px-4 text-body text-ink focus-visible:focus-ring"
        />
      </label>

      <label className="space-y-2">
        <span className="block font-medium">Maximum price</span>
        <input
          type="number"
          min="0"
          step="0.01"
          value={maxPrice}
          onChange={(event) => setMaxPrice(event.target.value)}
          className="h-touch w-full rounded-field bg-page px-4 text-body text-ink focus-visible:focus-ring"
        />
      </label>

      <label className="space-y-2">
        <span className="block font-medium">Sort by</span>
        <select
          value={sortBy}
          onChange={(event) =>
           setSortBy(event.target.value)
          }
          className="h-touch w-full rounded-field bg-page px-4 text-body text-ink focus-visible:focus-ring"
        >
          <option value="">Default order</option>
          <option value="price">Price</option>
          <option value="duration">Duration</option>
          <option value="departure">Departure time</option>
        </select>
      </label>

      <label className="space-y-2">
        <span className="block font-medium">Direction</span>
        <select
          value={order}
          onChange={(event) =>
            setOrder(event.target.value as "asc" | "desc")
          }
          disabled={!sortBy}
          className="h-touch w-full rounded-field bg-page px-4 text-body text-ink focus-visible:focus-ring disabled:opacity-50"
        >
          <option value="asc">Lowest / earliest first</option>
          <option value="desc">Highest / latest first</option>
        </select>
      </label>

      <div className="flex flex-col justify-end gap-2">
        <button
          type="submit"
          className="h-touch rounded-pill bg-action px-5 font-semibold text-on-action hover:opacity-90"
        >
          Apply
        </button>
        {error && (
          <p role="alert" className="text-sm text-warning-ink">
            {error}
          </p>
        )}
      </div>
    </form>
  );
}