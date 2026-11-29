import { api } from "./client";
import { toPage, type Page } from "./shared";

/** Reference data (public, backend/src/modules/reference-data and airports). Lists are paginated (max limit 100). */
export interface Country {
  code: string;
  name: string;
  currency: string;
}

export interface City {
  cityId: string;
  name: string;
  countryCode: string;
}

export interface Airport {
  iataCode: string;
  name: string;
  cityId: string;
  countryCode: string;
  /** IANA zone: use with formatInAirportTz. */
  timeZone: string;
}

type ListResponse<T> = Parameters<typeof toPage<T>>[0];

export const referenceApi = {
  countries: async (search?: string, limit = 20): Promise<Page<Country>> =>
    toPage(await api.get<ListResponse<Country>>("/countries", { query: { search, limit } })),

  /** countryCode filters by country (backend param name: parentId). */
  cities: async (search?: string, countryCode?: string, limit = 20): Promise<Page<City>> =>
    toPage(await api.get<ListResponse<City>>("/cities", { query: { search, parentId: countryCode, limit } })),

  /** search matches the airport name or IATA code. */
  airports: async (
    params: { search?: string; countryCode?: string; cityId?: string; limit?: number } = {},
  ): Promise<Page<Airport>> =>
    toPage(await api.get<ListResponse<Airport>>("/airports", { query: { limit: 20, ...params } })),

  /** Distinct currencies of the supported countries: { items: ["AED", "EGP", ...] }. */
  currencies: async (): Promise<string[]> => (await api.get<{ items: string[] }>("/currencies")).items,
};
