"use client";

import { useState } from "react";

import { findDestination } from "../destinations";
import { SAMPLE_HOME_ORIGIN, SAMPLE_MAP_DESTINATIONS } from "../sample-data";
import { RouteMap } from "./route-map";
import { SearchBoard } from "./search-board";

/** Holds the chosen home city and destination, shared by the map card and the search board. */
export function HomeExplorer() {
  const [originIata, setOriginIata] = useState(SAMPLE_HOME_ORIGIN);
  const [destinationIata, setDestinationIata] = useState<string | null>(null);

  const origin = findDestination(originIata) ?? SAMPLE_MAP_DESTINATIONS[0];
  const destination = destinationIata ? (findDestination(destinationIata) ?? null) : null;

  const changeOrigin = (iata: string) => {
    setOriginIata(iata);
    if (iata === destinationIata) setDestinationIata(null);
  };

  return (
    <div className="flex flex-col gap-6">
      <RouteMap
        origin={origin}
        destination={destination}
        onOriginChange={changeOrigin}
        onDestinationChange={setDestinationIata}
      />
      <section aria-labelledby="search-heading" className="flex flex-col gap-3">
        <h2 id="search-heading" className="sr-only">
          Search flights and hotels
        </h2>
        <SearchBoard
          originIata={origin.iata}
          destinationIata={destination?.iata ?? null}
          destinationCityId={destination?.cityId ?? null}
          destinationCity={destination?.city ?? null}
        />
      </section>
    </div>
  );
}
