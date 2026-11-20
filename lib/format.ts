/* ONE WAY TO WRITE A NUMBER IN THE PORTAL. The formatter lives in the
   metric core (lib/market/core/format.ts), because the metrics write
   numbers into their own words — a finding's headline, a report line —
   and must format them exactly as the screen does. */
export { LOCALE, fmt, count, possessive } from "@/lib/market/core/format";
