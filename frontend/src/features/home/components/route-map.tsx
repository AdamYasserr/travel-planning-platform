"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

import { OptionSelect } from "@/components/shared/option-select";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";

import { estimatedFlightTime, type Destination } from "../destinations";
import { SAMPLE_MAP_DESTINATIONS } from "../sample-data";

/** Map frame: a simple equirectangular crop from 85°W to 150°E and 60°N to 10°N. */
const VIEW = { w: 1000, h: 520, minLon: -85, maxLon: 150, maxLat: 60, minLat: 10 };

function project(d: Pick<Destination, "lat" | "lon">) {
  const x = ((d.lon - VIEW.minLon) / (VIEW.maxLon - VIEW.minLon)) * VIEW.w;
  const y = ((VIEW.maxLat - d.lat) / (VIEW.maxLat - VIEW.minLat)) * VIEW.h;
  return { x, y };
}

/** A gentle arc lifted above the straight line, like a flight path on a flat map. */
function arcPath(a: Destination, b: Destination): string {
  const p = project(a);
  const q = project(b);
  const mx = (p.x + q.x) / 2;
  const my = (p.y + q.y) / 2;
  const lift = Math.min(160, Math.hypot(q.x - p.x, q.y - p.y) * 0.28);
  return `M ${p.x} ${p.y} Q ${mx} ${my - lift} ${q.x} ${q.y}`;
}

/** Decorative contour lines, like the canvas Main board: gentle waves across the whole map. */
const CONTOURS = Array.from({ length: 8 }, (_, i) => {
  const y = 50 + i * 60;
  return `M-20 ${y}C110 ${y - 45} 210 ${y + 45} 330 ${y + 10}S560 ${y - 90} 700 ${y - 25}s260 20 320 -20`;
});

interface RouteMapProps {
  origin: Destination;
  destination: Destination | null;
  onOriginChange: (iata: string) => void;
  onDestinationChange: (iata: string) => void;
}

/**
 * Home hero map: tap a pin to draw the route from the home city and update the summary card.
 * The arc animates only after a tap (and not at all with prefers-reduced-motion).
 */
export function RouteMap({ origin, destination, onOriginChange, onDestinationChange }: RouteMapProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
      <div className="flex flex-col gap-3 self-start">
        <div className="relative aspect-[1000/520] overflow-hidden rounded-panel bg-tint-sage">
          <svg viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} className="absolute inset-0 size-full" role="img" aria-labelledby="map-title">
            <title id="map-title">
              {destination ? `Route from ${origin.city} to ${destination.city}` : `Destinations from ${origin.city}`}
            </title>
            <g className="text-route-1" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.6">
              {CONTOURS.map((d) => (
                <path key={d} d={d} />
              ))}
            </g>
            {/* Every possible route from home, dashed; the picked one is drawn solid on top. */}
            <g className="text-ink-muted" fill="none" stroke="currentColor" strokeOpacity="0.45" strokeWidth="3" strokeDasharray="3 9" strokeLinecap="round">
              {SAMPLE_MAP_DESTINATIONS.filter((d) => d.iata !== origin.iata).map((d) => (
                <path key={d.iata} d={arcPath(origin, d)} />
              ))}
            </g>
            {destination ? (
              <path
                key={`${origin.iata}-${destination.iata}`}
                d={arcPath(origin, destination)}
                className="route-draw text-action"
                fill="none"
                stroke="currentColor"
                strokeWidth="5"
                strokeLinecap="round"
                pathLength={1}
              />
            ) : null}
          </svg>

          {SAMPLE_MAP_DESTINATIONS.map((d) => {
            const { x, y } = project(d);
            const isOrigin = d.iata === origin.iata;
            const isSelected = d.iata === destination?.iata;
            return (
              <button
                key={d.iata}
                type="button"
                disabled={isOrigin}
                onClick={() => onDestinationChange(d.iata)}
                aria-pressed={isSelected}
                aria-label={isOrigin ? `${d.city}, your home city` : `${d.city}, from ${formatMoney(d.fromPrice)}`}
                style={{ left: `${(x / VIEW.w) * 100}%`, top: `${(y / VIEW.h) * 100}%` }}
                className="group absolute flex size-touch -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-pill focus-visible:focus-ring disabled:cursor-default max-md:pointer-events-none"
              >
                <span
                  key={isSelected ? "picked" : "idle"}
                  className={cn(
                    "block rounded-pill border-ink",
                    isOrigin
                      ? "size-4 border-3 bg-ink"
                      : isSelected
                        ? "pin-pop size-5 border-3 bg-action"
                        : "size-4 border-3 bg-surface group-hover:bg-tint-sand",
                  )}
                />
                <span
                  className={cn(
                    "pointer-events-none absolute top-full z-10 mt-0.5 rounded-pill bg-surface px-2 text-caption font-semibold whitespace-nowrap",
                    isSelected || isOrigin ? "block text-ink" : "hidden text-ink-muted group-hover:block group-focus-visible:block",
                  )}
                  aria-hidden
                >
                  {d.city}
                </span>
              </button>
            );
          })}
        </div>
        <ul aria-label="Destinations" className="flex flex-wrap gap-2">
          {SAMPLE_MAP_DESTINATIONS.filter((d) => d.iata !== origin.iata).map((d) => {
            const picked = d.iata === destination?.iata;
            return (
              <li key={d.iata}>
                <button
                  type="button"
                  aria-pressed={picked}
                  onClick={() => onDestinationChange(d.iata)}
                  className={cn(
                    "inline-flex min-h-touch items-center rounded-pill px-4 text-body font-semibold transition-colors focus-visible:focus-ring",
                    picked ? "bg-action text-on-action" : "bg-surface text-ink hover:bg-tint-sand",
                  )}
                >
                  {d.city}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <aside aria-live="polite" className="flex flex-col gap-4 rounded-card bg-surface p-6">
        <OriginPicker origin={origin} onChange={onOriginChange} />
        {destination ? (
          <>
            <div className="flex flex-col gap-1">
              <p className="text-caption text-ink-muted">
                {origin.city} to {destination.city}
              </p>
              <p className="text-headline font-bold">{destination.city}</p>
            </div>
            <dl className="grid grid-cols-2 gap-3">
              <div className="rounded-field bg-tint-sage p-3">
                <dt className="text-caption text-ink-muted">Flight time</dt>
                <dd className="tabular font-semibold">≈ {estimatedFlightTime(origin, destination)}</dd>
              </div>
              <div className="rounded-field bg-tint-sand p-3">
                <dt className="text-caption text-ink-muted">Flights from</dt>
                <dd className="tabular font-semibold">{formatMoney(destination.fromPrice)}</dd>
              </div>
            </dl>
            <p className="text-caption text-ink-muted">Estimates. Search to see real times and prices.</p>
            <div className="mt-auto flex flex-col gap-2">
              <Button asChild>
                <Link href={`/flights?origin=${origin.iata}&destination=${destination.iata}&adults=1`}>Search flights</Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href={`/hotels?city=${destination.cityId}&guests=1`}>Find hotels in {destination.city}</Link>
              </Button>
            </div>
          </>
        ) : (
          <p className="text-body text-ink-muted">Tap a destination on the map to see the route, flight time and starting price.</p>
        )}
      </aside>
    </div>
  );
}

function OriginPicker({ origin, onChange }: { origin: Destination; onChange: (iata: string) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="home-origin" className="text-caption font-semibold">
        Home city
      </label>
      <OptionSelect
        id="home-origin"
        value={origin.iata}
        onValueChange={onChange}
        options={SAMPLE_MAP_DESTINATIONS.map((d) => ({ value: d.iata, label: `${d.city} (${d.iata})` }))}
      />
    </div>
  );
}
