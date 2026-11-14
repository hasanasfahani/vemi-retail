/* ============================================================
   CITY HEALTH.

   The same composite as everywhere else — availability 30, shelf 25,
   assortment 20, price 15, POSM 10 — computed per governorate, so a reader
   can see which market is healthy before opening the map to find out
   where inside it the problem sits.

   ONE DELIBERATE DIFFERENCE FROM THE BRAND CARDS. There, shelf had to
   be scored as conversion, because comparing brands of different sizes
   against one par would rate a small brand as failing for being small.
   Here the comparison is ONE brand across several places, so the par
   is exactly the right yardstick: Baghdad holding 31% where the
   contract expects 40% is a real shortfall, not an artefact of
   Baghdad's size. Same formula, different question, and the two
   sections say which is which.
   ============================================================ */

import { governorates, clientBrand, skus } from "./index";
import { executionComposite } from "./composite";
import { getTargets } from "./settings";
import { KPI_NAME } from "./kpiLabels";
import type { MarketView } from "./filters";
import { scoreBand, type Band } from "@/components/market/ui/health";
import type { ComponentId, HealthComponent } from "./brandHealth";

const skuBrand = new Map(skus.map((s) => [s.id, s.brandId]));

export type GovernorateHealth = {
  governorateId: string;
  name: string;
  /* The city the audit actually works. Nineveh's is Mosul. */
  capital: string;
  score: number;
  band: Band;
  delta: number | null;
  components: HealthComponent[];
  weakest: HealthComponent;
  outlets: number;
  share: number;
  /* Outlets the audit has NOT reached in this city yet — a low score
     over eleven outlets is a different fact from the same score over
     two hundred, and the card shows both. */
  inScope: number;
};

const LABEL: Record<ComponentId, string> = KPI_NAME;

function healthFor(governorateId: string, view: MarketView): Omit<GovernorateHealth, "delta"> | null {
  const city = governorates.find((c) => c.id === governorateId);
  if (!city) return null;

  const outlets = view.outlets.filter((o) => o.governorateId === governorateId);
  if (outlets.length === 0) return null;
  const ids = new Set(outlets.map((o) => o.id));

  const cells = view.cells.filter((c) => ids.has(c.posId));
  if (!cells.some((c) => skuBrand.get(c.skuId) === clientBrand.id)) return null;

  /* The one composite every surface uses (./composite.ts), shelf scored
     against the contracted par — see the note at the top. */
  const c = executionComposite(
    {
      scores: view.scores.filter((s) => ids.has(s.posId)),
      cells,
      prices: view.prices.filter((p) => ids.has(p.posId)),
      posm: view.posm.filter((p) => ids.has(p.posId)),
    },
    getTargets().shelfShare
  );
  if (c.score === null) return null;

  const DISPLAY: Record<ComponentId, string> = {
    availability: `${c.availability}% on shelf`,
    shelfShare: `${c.share}% of the fixture`,
    assortment: `${c.assortment}% of the expected range`,
    price: `${c.price}% within 5% of list`,
    posm: `${c.posm}% of material present`,
  };
  /* A component with nothing to measure in this city is left off the
     card rather than shown at 0. */
  const components: HealthComponent[] = c.parts.flatMap((part) =>
    part.score === null
      ? []
      : [{ id: part.id, label: LABEL[part.id], score: part.score, weight: part.weight, display: DISPLAY[part.id] }]
  );
  const weakest = [...components].sort((a, b) => a.score - b.score)[0];

  return {
    governorateId,
    name: city.name,
    capital: city.capital,
    score: c.score,
    band: scoreBand(c.score),
    components,
    weakest,
    outlets: outlets.length,
    share: c.share ?? 0,
    inScope: city.pos,
  };
}

export function governorateHealth(view: MarketView, previous?: MarketView | null): GovernorateHealth[] {
  return governorates
    .flatMap((city) => {
      const now = healthFor(city.id, view);
      if (!now) return [];
      const before = previous ? healthFor(city.id, previous) : null;
      return [{ ...now, delta: before ? now.score - before.score : null }];
    })
    .sort((a, b) => b.score - a.score);
}
