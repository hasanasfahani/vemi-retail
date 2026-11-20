/* ============================================================
   TARGETS — the client's contractual goals.

   A TARGET is a business decision ("availability should be 95%"), so
   when it moves every band, badge and headline moves with it. A
   THRESHOLD (./insights.ts) is calibrated to what the market varies by
   and does not move with a target. See lib/market/settings.ts for the
   longer note.

   The core never stores targets. The context carries a `targets()`
   getter (./context.ts): the portal hands in its live settings store,
   and anything without one (the release builder, a test) reads the
   defaults published with the market.
   ============================================================ */

import { KPI_HINT, KPI_NAME } from "./kpiLabels";
import type { Market } from "./types";

export type Targets = {
  availability: number;
  shelfShare: number;
  assortment: number;
  price: number;
  posm: number;
  score: number;
};

/* The targets published with the market: its KPI targets, with shelf
   share read off the contracted par. */
export function defaultTargets(market: Pick<Market, "kpiTargets" | "sharePar">): Targets {
  const { kpiTargets, sharePar } = market;
  return {
    availability: kpiTargets.availability,
    shelfShare: Math.round(sharePar * 100),
    assortment: kpiTargets.assortment,
    price: kpiTargets.price,
    posm: kpiTargets.posm,
    score: kpiTargets.score,
  };
}

/* Names and hints both come from the one map. */
export const TARGET_META: { id: keyof Targets; label: string; hint: string }[] = (
  ["availability", "shelfShare", "assortment", "price", "posm", "score"] as const
).map((id) => ({ id, label: KPI_NAME[id], hint: KPI_HINT[id] }));
