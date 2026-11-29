import type { Destination } from "./destinations";

/**
 * SAMPLE DATA, NOT FROM THE BACKEND. The home map pins and their "from" prices.
 * Airports and cities match the seeded reference data (backend/data/reference). `fromPrice` is an
 * invented display figure in the platform currency, not a quote. There is no popular-routes or
 * from-price endpoint yet: when one exists, replace this constant with that call.
 */
export const SAMPLE_MAP_DESTINATIONS: readonly Destination[] = [
  { iata: "CAI", city: "Cairo", cityId: "cairo", countryCode: "EG", lat: 30.12, lon: 31.41, fromPrice: 90 },
  { iata: "DXB", city: "Dubai", cityId: "dubai", countryCode: "AE", lat: 25.25, lon: 55.36, fromPrice: 210 },
  { iata: "RUH", city: "Riyadh", cityId: "riyadh", countryCode: "SA", lat: 24.96, lon: 46.7, fromPrice: 180 },
  { iata: "LHR", city: "London", cityId: "london", countryCode: "GB", lat: 51.47, lon: -0.45, fromPrice: 340 },
  { iata: "CDG", city: "Paris", cityId: "paris", countryCode: "FR", lat: 49.01, lon: 2.55, fromPrice: 310 },
  { iata: "FRA", city: "Frankfurt", cityId: "frankfurt", countryCode: "DE", lat: 50.04, lon: 8.56, fromPrice: 290 },
  { iata: "JFK", city: "New York", cityId: "new_york", countryCode: "US", lat: 40.64, lon: -73.78, fromPrice: 690 },
  { iata: "HND", city: "Tokyo", cityId: "tokyo", countryCode: "JP", lat: 35.55, lon: 139.78, fromPrice: 820 },
];;

/** Sample home city for the map (the backend has no "home city" on the profile yet). */
export const SAMPLE_HOME_ORIGIN = "CAI";
