/* ============================================================
   THE EXECUTION SCORE — ONE DEFINITION FOR EVERY SCOPE.

   availability 30 · shelf 25 · assortment 20 · price 15 · POSM 10,
   each component computed across ALL the readings in scope, then
   weighted:

     availability  in-stock client listings ÷ client listings
     shelf         client facings ÷ every facing, scored against the
                   contracted par and capped at 100 (holding more than
                   par earns no extra credit)
     assortment    each outlet's share of the range its channel is
                   expected to carry, capped at 100 (as scored per
                   outlet), averaged
     price         client readings within 5% of list ÷ client readings
     POSM          material found ÷ material checked

   A component with nothing to measure in scope is left out and the
   weights renormalise over the rest, the same rule the per-outlet
   score follows in the generator.

   It used to exist twice. The KPI tile, the Performance page and the
   reports averaged per-outlet scores, while the governorate cards and
   the watchlist's city watches used this pooled composite, so with
   Baghdad selected the tile said 81 and Baghdad's card said 83 (plan
   D9). Every surface now calls this function, and the generator's
   trend history (scripts/build-market-data.mjs, `aggregate`) follows
   the same arithmetic; lib/market/composite.test.ts holds the two
   together.
   ============================================================ */

import type { MarketContext } from "./context";
import type { Cell, PosScore, PosmReading, PriceReading } from "./types";
import type { ComponentId } from "./brandHealth";

const r1 = (n: number) => Math.round(n * 10) / 10;
const rate = (n: number, d: number) => (d === 0 ? null : r1((n / d) * 100));

export type CompositeRows = {
  /* One per audited outlet in scope; assortment is read from these,
     the same per-outlet figure the Assortment tile averages. */
  scores: PosScore[];
  cells: Cell[];
  prices: PriceReading[];
  posm: PosmReading[];
};

export type CompositePart = {
  id: ComponentId;
  /* The 0–100 figure that enters the composite, or null when the scope
     has nothing to measure for it. */
  score: number | null;
  weight: number;
};

export type Composite = {
  /* Null only when no component has a reading at all. */
  score: number | null;
  parts: CompositePart[];
  /* The measured values behind the parts, in their own units. */
  availability: number | null;
  share: number | null;
  assortment: number | null;
  price: number | null;
  posm: number | null;
};

/** The execution composite over a set of rows. `par` is the shelf-share target in percent. */
export function executionComposite(ctx: MarketContext, rows: CompositeRows, par: number): Composite {
  const { clientBrand, scoreWeights, skuBrand } = ctx;
  const own = rows.cells.filter((c) => skuBrand.get(c.skuId) === clientBrand.id);
  const stocked = own.filter((c) => c.state === "in-stock");
  const availability = rate(stocked.length, own.length);

  const allStocked = rows.cells.filter((c) => c.state === "in-stock");
  const totalFacings = allStocked.reduce((s, c) => s + c.facings, 0);
  const share = rate(stocked.reduce((s, c) => s + c.facings, 0), totalFacings);
  const shelfScore =
    share === null ? null : par <= 0 ? 0 : Math.min(100, r1((share / par) * 100));

  const ranges = rows.scores.map((s) => s.assortment);
  const assortment = ranges.length ? r1(ranges.reduce((a, b) => a + b, 0) / ranges.length) : null;

  const readings = rows.prices.filter((p) => skuBrand.get(p.skuId) === clientBrand.id);
  const price = rate(readings.filter((p) => p.compliant).length, readings.length);

  const posm = rate(rows.posm.filter((p) => p.present).length, rows.posm.length);

  const parts: CompositePart[] = [
    { id: "availability", score: availability, weight: scoreWeights.availability },
    { id: "shelfShare", score: shelfScore, weight: scoreWeights.shelfShare },
    { id: "assortment", score: assortment, weight: scoreWeights.assortment },
    { id: "price", score: price, weight: scoreWeights.price },
    { id: "posm", score: posm, weight: scoreWeights.posm },
  ];
  const applicable = parts.filter((p): p is CompositePart & { score: number } => p.score !== null);
  const weight = applicable.reduce((s, p) => s + p.weight, 0);
  const score = weight
    ? Math.round(applicable.reduce((s, p) => s + p.score * p.weight, 0) / weight)
    : null;

  return { score, parts, availability, share, assortment, price, posm };
}
