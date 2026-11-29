import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { cn } from "@/lib/utils";

import { Label } from "@/components/ui/label";

interface ControlProps {
  id?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  "aria-required"?: boolean;
}

interface FormFieldProps {
  /** id of the control; also used for the label and the error/hint ids. */
  id: string;
  label: ReactNode;
  /** GEN-02: the field's error message (react-hook-form `errors.x?.message`). */
  error?: string;
  hint?: ReactNode;
  required?: boolean;
  className?: string;
  /** One control (Input, Textarea, SelectTrigger wrapper, CountrySelect ...). id and aria props are added for you. */
  children: ReactElement<ControlProps>;
}

/**
 * Visible label + control + hint + field error, wired for screen readers.
 *   <FormField id="email" label="Email" error={errors.email?.message}>
 *     <Input type="email" {...register("email")} />
 *   </FormField>
 */
export function FormField({ id, label, error, hint, required, className, children }: FormFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  const control: ReactNode = isValidElement(children)
    ? cloneElement(children, {
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy,
        "aria-required": required || undefined,
      })
    : children;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Label htmlFor={id}>
        {label}
        {required ? <span className="text-ink-muted font-normal">(required)</span> : null}
      </Label>
      {control}
      {hint ? (
        <p id={hintId} className="text-caption text-ink-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-caption font-semibold text-warning-ink">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Form-level message (an error that does not belong to one field). */
export function FormAlert({ children, tone = "error" }: { children: ReactNode; tone?: "error" | "info" }) {
  if (!children) return null;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-field px-4 py-3 text-body",
        tone === "error" ? "bg-warning-tint text-warning-ink" : "bg-tint-sage text-ink",
      )}
    >
      {children}
    </div>
  );
}
