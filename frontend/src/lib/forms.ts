import type { FieldValues, Path, UseFormSetError } from "react-hook-form";

import { errorMessage, isApiError } from "./api/errors";

/**
 * GEN-02: puts the backend's field errors ({ field, messages[] }) on the matching react-hook-form fields.
 * Anything that does not match a form field is returned as one message for a form-level alert.
 *
 *   catch (e) { setFormError(applyApiErrors(e, form.setError, ["email", "password"])); }
 */
export function applyApiErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
  /**
   * For 400s that come back without `errors[]`: when the message matches a pattern, show it on that field.
   *   applyApiErrors(e, setError, fields, { preferredCurrency: /currenc/i })
   */
  messageToField?: Partial<Record<Path<T>, RegExp>>,
): string | null {
  if (!isApiError(error)) return errorMessage(error);

  if (error.status === 400 && error.fieldErrors.length === 0 && messageToField) {
    for (const [field, pattern] of Object.entries(messageToField) as [Path<T>, RegExp][]) {
      if (pattern.test(error.message)) {
        setError(field, { type: "server", message: error.message }, { shouldFocus: true });
        return null;
      }
    }
  }

  const known = new Set<string>(fields);
  const leftovers: string[] = [];
  for (const { field, messages } of error.fieldErrors) {
    const message = messages.join(". ");
    if (known.has(field)) setError(field as Path<T>, { type: "server", message }, { shouldFocus: true });
    else leftovers.push(message);
  }

  if (error.fieldErrors.length === 0) return error.message;
  return leftovers.length ? leftovers.join(". ") : null;
}
