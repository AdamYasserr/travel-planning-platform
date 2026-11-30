import { z } from "zod";

/** Shared by the profile form and the admin create form (FLT-01). */
export const airlineSchema = z.object({
  name: z.string().trim().min(1, "Enter the airline name"),
  code: z
    .string()
    .trim()
    .min(2, "The airline code is 2 or 3 letters")
    .max(3, "The airline code is 2 or 3 letters")
    .regex(/^[A-Za-z0-9]+$/, "Use letters and digits only"),
});
export type AirlineValues = z.infer<typeof airlineSchema>;

export const AIRLINE_FIELDS = ["name", "code"] as const;

/** Backend 400/409 messages without field errors are put on the matching field. */
export const AIRLINE_MESSAGE_TO_FIELD = { code: /code|already|exists|duplicate/i, name: /name/i } as const;