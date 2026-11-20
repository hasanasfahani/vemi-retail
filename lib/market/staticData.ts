/* ============================================================
   THE SHIPPED PAYLOAD — the portal's market, as static JSON.

   Read once, here, and reshaped by the development data switch
   (./fixtures.ts). ./index.ts builds the market context from it, and
   ./settings.ts reads the published targets from it; keeping the load
   in its own module is what lets both do so without importing each
   other.

   Rebuild the underlying files with:
     node scripts/build-market-data.mjs
     node scripts/check-market-data.mjs
   ============================================================ */

import marketJson from "../data/market/market.json";
import trendsJson from "../data/market/trends.json";
import currentJson from "../data/market/month-current.json";
import type { Market, RawMonth, Trends } from "./core/types";
import { shapeMarket, shapeTrends } from "./fixtures";

/* In development the payload can be swapped for a worst-case one
   (`?data=worst|empty|one`, see ./fixtures.ts). In production every
   shaper hands back exactly what it was given. */
export const shippedCurrent = currentJson as unknown as RawMonth;
export const market = shapeMarket(marketJson as unknown as Market, shippedCurrent);
export const trends = shapeTrends(trendsJson as unknown as Trends, market.contract.currentMonth);
