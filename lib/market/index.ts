/* ============================================================
   MARKET DATA ACCESS.

   Pages call these and never touch the JSON. The metric code itself
   lives in ./core and takes its data as an argument; this file builds
   the portal's one market context from the shipped payload
   (./staticData.ts) and hands out the same names the pages have always
   imported. When a real audit database arrives, only the loading
   changes: each getter becomes a fetch and the payload shapes already
   match.
   ============================================================ */

import { market, shippedCurrent, trends } from "./staticData";
import { createContext, hydrateMonth, paceOf as paceFor, type MarketContext } from "./core/context";
import type { MonthData, RawMonth } from "./core/types";
import { shapeMonth } from "./fixtures";
import { getTargets } from "./settings";

export * from "./types";
export { dataMode, DATA_MODES, DATA_PARAM, type DataMode } from "./fixtures";
export type { MarketContext, MarketData } from "./core/context";
export { market, trends };

/* The current month, hydrated once on load (index tuples → rows, see
   hydrateMonth in ./core/context.ts). */
export const current: MonthData = hydrateMonth(
  market,
  shapeMonth(shippedCurrent, true, market, shippedCurrent)
);

/* The portal's market. Targets are read live from the Setup page's
   store, so editing one moves every band at once. */
export const marketContext: MarketContext = createContext(
  { market, trends, current },
  { targets: getTargets }
);

export const {
  contract, months, governorates, districts, channels, retailers,
  brands, skus, auditors, followUps, posmTypes, oosReasons, scoreWeights,
  sharePar, requiredSkus, kpiTargets, pos,
  /* Cycles after the current one exist in the data so a follow-up audit
     has a destination. Anything reporting on the market as it stands
     should read `months` up to the current one; anything scheduling
     forward reads these. */
  plannedMonths, historicMonths,
  /* The company, not the lead brand — see ./core/context.ts. */
  clientBrand, clientOwner, portfolioBrands, currentMonth,
} = marketContext;

/* ---------- lookups ---------- */

export const {
  governorateOf, brandOf, skuOf, posOf, channelOf, posmTypeOf, auditorOf,
  auditorName, reasonOf, governorateName, brandName, skuName, channelName,
  districtsIn, monthLabel,
} = marketContext;

/* ---------- months on demand ---------- */

const cache = new Map<string, MonthData>();
cache.set(currentMonth, current);

export const cachedMonth = (id: string) => cache.get(id);

/* Any month other than the current one is fetched the first time it is
   asked for, so the default load carries one month rather than six. */
export async function loadMonth(id: string): Promise<MonthData> {
  const held = cache.get(id);
  if (held) return held;
  const raw = (await import(`../data/market/month-${id}.json`)).default;
  const hydrated = hydrateMonth(
    market,
    shapeMonth(raw as unknown as RawMonth, id === currentMonth, market, shippedCurrent)
  );
  cache.set(id, hydrated);
  return hydrated;
}

/* ---------- coverage pace ----------

   The rule is ./core/context.ts `paceOf`; here the day counts default
   to the contract's. Read at call time, because the dev data switch
   replaces the contract's days. */
export function paceOf(
  audited: number,
  remaining: number,
  daysElapsed = contract.daysElapsed,
  daysRemaining = contract.daysRemaining
) {
  return paceFor(audited, remaining, daysElapsed, daysRemaining);
}
