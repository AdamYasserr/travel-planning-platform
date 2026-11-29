"use client";

import { referenceApi, type Airport, type City, type Country } from "@/lib/api/reference";

import { SearchSelect, type SearchSelectProps } from "./search-select";

type BaseProps<T> = Omit<
  SearchSelectProps<T>,
  "queryKey" | "fetchItems" | "getValue" | "getLabel" | "getDescription"
>;

/** GEN-12. Value: ISO country code ("EG"). onChange also gives the Country (name, currency). */
export function CountrySelect(props: BaseProps<Country>) {
  return (
    <SearchSelect
      placeholder="Search countries"
      {...props}
      queryKey={["reference", "countries"]}
      fetchItems={async (search) => (await referenceApi.countries(search)).items}
      getValue={(c) => c.code}
      getLabel={(c) => c.name}
      getDescription={(c) => `${c.code} · ${c.currency}`}
    />
  );
}

/** GEN-12. Value: city id ("cairo"). Pass countryCode to limit the list to one country. */
export function CitySelect({ countryCode, ...props }: BaseProps<City> & { countryCode?: string | null }) {
  return (
    <SearchSelect
      placeholder="Search cities"
      {...props}
      queryKey={["reference", "cities", countryCode ?? null]}
      fetchItems={async (search) => (await referenceApi.cities(search, countryCode ?? undefined)).items}
      getValue={(c) => c.cityId}
      getLabel={(c) => c.name}
      getDescription={(c) => c.countryCode}
    />
  );
}

/** FLT-02. Value: IATA code ("CAI"). onChange gives the Airport, including its IANA timeZone. */
export function AirportSelect({
  countryCode,
  cityId,
  ...props
}: BaseProps<Airport> & { countryCode?: string | null; cityId?: string | null }) {
  return (
    <SearchSelect
      placeholder="City or airport code"
      {...props}
      queryKey={["reference", "airports", countryCode ?? null, cityId ?? null]}
      fetchItems={async (search) =>
        (
          await referenceApi.airports({
            search,
            countryCode: countryCode ?? undefined,
            cityId: cityId ?? undefined,
          })
        ).items
      }
      getValue={(a) => a.iataCode}
      getLabel={(a) => `${a.name} (${a.iataCode})`}
      getDescription={(a) => `${a.countryCode} · ${a.timeZone}`}
    />
  );
}
