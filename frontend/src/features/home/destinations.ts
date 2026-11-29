import { SAMPLE_MAP_DESTINATIONS } from "./sample-data";

/** A city on the home map. */
export interface Destination {
  iata: string;
  city: string;
  cityId: string;
  countryCode: string;
  lat: number;
  lon: number;
  fromPrice: number;
}

export function findDestination(iata: string): Destination | undefined {
  return SAMPLE_MAP_DESTINATIONS.find((d) => d.iata === iata);
}

/** Great-circle distance in km. */
export function distanceKm(a: Destination, b: Destination): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Rough non-stop flight time: 820 km/h cruise plus 30 min for take-off and landing. "4 h 05 min" */
export function estimatedFlightTime(a: Destination, b: Destination): string {
  const minutes = Math.round((distanceKm(a, b) / 820) * 60 + 30);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h} h ${String(m).padStart(2, "0")} min`;
}
