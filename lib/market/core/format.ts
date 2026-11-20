/* ============================================================
   ONE WAY TO WRITE A NUMBER IN THE PORTAL.

   A bare `toLocaleString()` formats with whatever language the
   browser is set to, so a reader with Arabic as their browser language
   saw "٨٣٫٣" in one tile and "87.6" in the next, and the server and
   the browser could disagree about the same figure. Every number goes
   through here instead, with the locale stated (plan D6: Latin digits,
   matching the mono figures and the charts; revisit with an Arabic
   portal).

   Counts carry their noun through `count()`, because "1 outlets" in a
   product that asks to be trusted with numbers reads as a large error.
   ============================================================ */

export const LOCALE = "en-US";

const formatters = new Map<string, Intl.NumberFormat>();

function formatter(digits?: number): Intl.NumberFormat {
  const key = digits === undefined ? "auto" : String(digits);
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat(
      LOCALE,
      digits === undefined ? undefined : { minimumFractionDigits: digits, maximumFractionDigits: digits }
    );
    formatters.set(key, f);
  }
  return f;
}

/** 1284 → "1,284". With `digits`, a fixed number of decimals: fmt(83, 1) → "83.0". */
export function fmt(n: number, digits?: number): string {
  return formatter(digits).format(n);
}

/** count(1, "outlet") → "1 outlet"; count(1284, "outlet") → "1,284 outlets". */
export function count(n: number, one: string, many = `${one}s`): string {
  return `${fmt(n)} ${n === 1 ? one : many}`;
}

/** "Pepsi" → "Pepsi's"; "Baghdad Soft Drinks" → "Baghdad Soft Drinks'". */
export function possessive(name: string): string {
  return /s$/i.test(name.trim()) ? `${name}'` : `${name}'s`;
}
