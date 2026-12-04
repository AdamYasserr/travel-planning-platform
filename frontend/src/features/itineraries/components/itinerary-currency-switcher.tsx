"use client";

import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { FormAlert, FormField } from "@/components/shared/form-field";
import { OptionSelect } from "@/components/shared/option-select";
import { referenceApi } from "@/lib/api/reference";
import { errorMessage } from "@/lib/api/errors";

export function ItineraryCurrencySwitcher({
  itineraryId,
  currency,
}: {
  itineraryId: string;
  currency: string;
}) {
  const router = useRouter();

  const currencies = useQuery({
    queryKey: ["reference", "currencies"],
    queryFn: referenceApi.currencies,
    staleTime: Infinity,
  });

  const options = [...new Set([...(currencies.data ?? []), currency])].sort();

  function changeCurrency(nextCurrency: string) {
    router.replace(
      `/itineraries/${itineraryId}?currency=${encodeURIComponent(nextCurrency)}`,
    );
  }

  return (
    <div className="max-w-xs">
      <FormField
        id={`itinerary-currency-${itineraryId}`}
        label="Display currency"
        hint="Budget amounts will be converted to this currency."
      >
        <OptionSelect
          value={currency}
          onValueChange={changeCurrency}
          options={options}
          disabled={currencies.isPending || Boolean(currencies.error)}
          placeholder="Choose a currency"
        />
      </FormField>

      <FormAlert>
        {currencies.error ? errorMessage(currencies.error) : null}
      </FormAlert>
    </div>
  );
}