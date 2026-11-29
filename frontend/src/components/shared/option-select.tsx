"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export interface Option {
  value: string;
  label: string;
}

interface OptionSelectProps {
  id?: string;
  value: string | undefined;
  onValueChange: (value: string) => void;
  onBlur?: () => void;
  /** Strings are used as both value and label. */
  options: readonly (string | Option)[];
  placeholder?: string;
  disabled?: boolean;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  "aria-required"?: boolean;
}

/**
 * shadcn Select for a short fixed list, shaped to sit inside <FormField> (it receives the id and aria props).
 * With react-hook-form wrap it in <Controller> and pass field.value / field.onChange / field.onBlur.
 */
export function OptionSelect({ id, value, onValueChange, onBlur, options, placeholder, disabled, ...aria }: OptionSelectProps) {
  return (
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger id={id} onBlur={onBlur} {...aria}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => {
          const { value: v, label } = typeof option === "string" ? { value: option, label: option } : option;
          return (
            <SelectItem key={v} value={v}>
              {label}
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}
