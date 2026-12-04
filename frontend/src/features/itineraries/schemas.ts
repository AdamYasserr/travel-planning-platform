import { z } from "zod";

export const itinerarySchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Enter a title.")
    .max(100, "Use 100 characters or fewer."),
  countryIds: z
    .array(z.string().min(1))
    .min(1, "Choose at least one country."),
  startDate: z.string().min(1, "Choose a start date."),
});

export type ItineraryFormValues = z.infer<typeof itinerarySchema>;

export const itineraryDaySchema = z.object({
  cityId: z.string().min(1, "Choose a city for this day."),
  notes: z.string().trim(),
});

export type ItineraryDayFormValues = z.infer<typeof itineraryDaySchema>;

export const itineraryActivitySchema = z.object({
  name: z.string().trim().min(1, "Enter an activity name."),
  description: z.string().trim().min(1, "Enter an activity description."),
  time: z.string().refine(
    (value) => value === "" || /^([01]\d|2[0-3]):[0-5]\d$/.test(value),
    "Enter a time in 24-hour format.",
  ),
  cost: z.string().refine(
    (value) => value === "" || (/^\d+(\.\d+)?$/.test(value) && Number(value) >= 0),
    "Enter a non-negative amount.",
  ),
});

export type ItineraryActivityFormValues = z.infer<
  typeof itineraryActivitySchema
>;
const nonNegativeAmount = z
  .string()
  .refine(
    (value) => /^\d+(\.\d+)?$/.test(value) && Number(value) >= 0,
    "Enter a non-negative amount.",
  );

export const budgetEntrySchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, "Enter a description.")
    .max(120, "Use 120 characters or fewer."),
  category: z.enum([
    "food",
    "accommodation",
    "in_city_transport",
    "activities",
  ]),
  amount: nonNegativeAmount,
  currency: z.string().regex(/^[A-Z]{3}$/, "Choose a currency."),
});

export type BudgetEntryFormValues = z.infer<typeof budgetEntrySchema>;

export const transportCostSchema = z.object({
  mode: z.string().trim().min(1, "Enter the transport mode."),
  fromCityId: z.string().min(1, "Choose the starting city."),
  toCityId: z.string().min(1, "Choose the destination city."),
  amount: nonNegativeAmount,
  currency: z.string().regex(/^[A-Z]{3}$/, "Choose a currency."),
  dayId: z.string().min(1, "Choose the travel day."),
});

export type TransportCostFormValues = z.infer<typeof transportCostSchema>;