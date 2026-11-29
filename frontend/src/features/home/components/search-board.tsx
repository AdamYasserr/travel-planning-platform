"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { FlightSearchForm, HotelSearchForm } from "../search-forms";

/** Home search board: Flights and Hotels tabs sharing the destination chosen on the map. */
interface SearchBoardProps {
  originIata: string;
  destinationIata: string | null;
  destinationCityId: string | null;
  destinationCity: string | null;
}

export function SearchBoard({ originIata, destinationIata, destinationCityId, destinationCity }: SearchBoardProps) {
  return (
    <Tabs defaultValue="flights" className="gap-5 rounded-card bg-surface p-5 sm:p-8">
      <TabsList aria-label="What to search">
        <TabsTrigger value="flights">Flights</TabsTrigger>
        <TabsTrigger value="hotels">Hotels</TabsTrigger>
      </TabsList>
      <TabsContent value="flights">
        <FlightSearchForm defaultOrigin={originIata} defaultDestination={destinationIata} />
      </TabsContent>
      <TabsContent value="hotels">
        <HotelSearchForm defaultCity={destinationCityId} defaultCityLabel={destinationCity} />
      </TabsContent>
    </Tabs>
  );
}
