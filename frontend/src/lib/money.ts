/**
 * PAY-04: every booking price and payment uses one platform currency. The backend reads it from its
 * PLATFORM_CURRENCY env (default USD) and has no endpoint for it yet, so the frontend mirrors it here.
 * Prefer the `currency` field of an API response when it has one.
 */
export const PLATFORM_CURRENCY = (process.env.NEXT_PUBLIC_PLATFORM_CURRENCY ?? "USD").trim().toUpperCase();

/**
 * Formats an amount in major units: formatMoney(24150, "EGP") -> "EGP 24,150"; formatMoney(99.5) -> "USD 99.50".
 * Whole amounts drop the decimals. Render inside an element with the `tabular` class so digits line up.
 */
export function formatMoney(amount: number, currency: string = PLATFORM_CURRENCY): string {
  const code = currency.trim().toUpperCase();
  const whole = Number.isInteger(amount);
  try {
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency: code,
      currencyDisplay: "code",
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: 2,
    })
      .format(amount)
      .replace(/ /g, " ");
  } catch {
    return `${code} ${amount.toLocaleString("en", { maximumFractionDigits: 2 })}`;
  }
}
