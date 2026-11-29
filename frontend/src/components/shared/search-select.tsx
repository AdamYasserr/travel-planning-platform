"use client";

import { useEffect, useId, useMemo, useState, type KeyboardEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Popover } from "radix-ui";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";

import { errorMessage } from "@/lib/api/errors";

export interface SearchSelectProps<T> {
  id?: string;
  value: string | null;
  onChange: (value: string | null, item: T | null) => void;
  /** Cache key prefix plus anything the fetch depends on (e.g. ["cities", countryCode]). */
  queryKey: readonly unknown[];
  fetchItems: (search: string) => Promise<T[]>;
  getValue: (item: T) => string;
  getLabel: (item: T) => string;
  getDescription?: (item: T) => string;
  /** Text shown for `value` before its item has been loaded (e.g. the saved city name). */
  valueLabel?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  "aria-required"?: boolean;
}

/**
 * Accessible search-as-you-type select (WAI-ARIA combobox + listbox). Base for CountrySelect, CitySelect and
 * AirportSelect; reuse it for any backend-searched list.
 */
export function SearchSelect<T>({
  id,
  value,
  onChange,
  queryKey,
  fetchItems,
  getValue,
  getLabel,
  getDescription,
  valueLabel,
  placeholder = "Type to search",
  disabled,
  className,
  ...aria
}: SearchSelectProps<T>) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState<T | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(text?.trim() ?? ""), 250);
    return () => window.clearTimeout(timer);
  }, [text]);

  const query = useQuery({
    queryKey: [...queryKey, search],
    queryFn: () => fetchItems(search),
    enabled: open && !disabled,
    staleTime: 10 * 60 * 1000,
  });
  const items = useMemo(() => query.data ?? [], [query.data]);

  const loaded = items.find((item) => getValue(item) === value);
  const selectedLabel =
    selected && getValue(selected) === value
      ? getLabel(selected)
      : loaded
        ? getLabel(loaded)
        : (valueLabel ?? value ?? "");

  const choose = (item: T) => {
    setSelected(item);
    setText(null);
    setOpen(false);
    onChange(getValue(item), item);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, Math.max(items.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter" && open && items[active]) {
      event.preventDefault();
      choose(items[active]);
    } else if (event.key === "Escape") {
      setOpen(false);
      setText(null);
    }
  };

  const optionId = (index: number) => `${listId}-option-${index}`;

  return (
    <Popover.Root open={open && !disabled} onOpenChange={setOpen}>
      <Popover.Anchor asChild>
        <div className={cn("relative", className)}>
          <input
            id={id}
            type="text"
            role="combobox"
            autoComplete="off"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={open && items[active] ? optionId(active) : undefined}
            {...aria}
            disabled={disabled}
            placeholder={placeholder}
            value={text ?? selectedLabel}
            onChange={(event) => {
              setText(event.target.value);
              setActive(0);
              setOpen(true);
              if (event.target.value === "" && value !== null) onChange(null, null);
            }}
            onFocus={() => setOpen(true)}
            onClick={() => setOpen(true)}
            onBlur={() => {
              setOpen(false);
              setText(null);
            }}
            onKeyDown={onKeyDown}
            className="h-touch w-full min-w-0 rounded-field bg-page pr-10 pl-4 text-body text-ink outline-none placeholder:text-ink-muted focus-visible:focus-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:bg-warning-tint aria-invalid:outline-2 aria-invalid:outline-warning-ink"
          />
          <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
        </div>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          className="z-50 w-(--radix-popover-trigger-width) min-w-64 rounded-field bg-popover p-1 text-ink shadow-md"
        >
          <ul id={listId} role="listbox" className="max-h-72 overflow-y-auto">
            {query.isPending ? (
              <li className="px-3 py-3 text-ink-muted" role="presentation">
                Searching…
              </li>
            ) : query.error ? (
              <li className="px-3 py-3 text-warning-ink" role="presentation">
                {errorMessage(query.error)}
              </li>
            ) : items.length === 0 ? (
              <li className="px-3 py-3 text-ink-muted" role="presentation">
                No matches. Try another spelling.
              </li>
            ) : (
              items.map((item, index) => {
                const isSelected = getValue(item) === value;
                return (
                  <li
                    key={getValue(item)}
                    id={optionId(index)}
                    role="option"
                    aria-selected={isSelected}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => choose(item)}
                    onMouseEnter={() => setActive(index)}
                    className={cn(
                      "flex min-h-touch cursor-pointer items-center gap-3 rounded-md px-3 py-2",
                      index === active && "bg-tint-sage",
                    )}
                  >
                    <span className="flex flex-1 flex-col">
                      <span>{getLabel(item)}</span>
                      {getDescription ? <span className="text-caption text-ink-muted">{getDescription(item)}</span> : null}
                    </span>
                    {isSelected ? <CheckIcon className="size-4 text-action" aria-hidden /> : null}
                  </li>
                );
              })
            )}
          </ul>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
