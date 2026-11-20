/* ============================================================
   THE MARKET CONTEXT — what every metric reads.

   The metric core never imports its data. It is handed a context built
   from one market's bundles (master lists, the current month, trends),
   and every figure is computed from that. The portal builds one from
   its static JSON (lib/market/index.ts); the release builder will build
   one per release. Same functions, same numbers: one formula, one
   place (prd/04-CLIENT-PORTAL-PRD.md §2).

   A filtered view (`applyFilters`, ./filters.ts) carries its context as
   `view.ctx`, so a function that reads a view needs nothing else.
   Functions that don't take a view take the context first.
   ============================================================ */

import { defaultTargets, type Targets } from "./targets";
import type {
  Brand, Cell, Gap, Market, MonthData, PosScore, PosmReading, PriceReading,
  PromoReading, RawMonth, ShelfPosition, Trends,
} from "./types";

/* The bundles one market is computed from. */
export type MarketData = {
  market: Market;
  trends: Trends;
  /* The current month, hydrated (see `hydrateMonth`). */
  current: MonthData;
};

export type ContextOptions = {
  /* The client's live targets. Read at call time, so a target edited on
     the Setup page moves every band at once. Defaults to the targets
     published with the market. */
  targets?: () => Targets;
};

export function createContext(data: MarketData, options: ContextOptions = {}) {
  const { market, trends, current } = data;
  const {
    contract, months, governorates, districts, channels, posmTypes, auditors,
    oosReasons, brands, skus, pos,
  } = market;

  /* Cycles after the current one exist in the data so a follow-up audit
     has a destination. Anything reporting on the market as it stands
     reads `months` up to the current one; anything scheduling forward
     reads these. */
  const plannedMonths = months.filter((m) => m.planned);
  const historicMonths = months.filter((m) => !m.planned);

  const clientBrand = brands.find((b) => b.client) as Brand;
  /* The company, not the lead brand. Baghdad Soft Drinks owns Pepsi,
     7UP, Mirinda and Mountain Dew; share ceded from one of them to
     another is not a loss, and only an owner-level view can say so. */
  const clientOwner = clientBrand.owner;
  const portfolioBrands = brands.filter((b) => b.owner === clientOwner);
  /* The client brand's SKUs, in list order. */
  const clientSkus = skus.filter((s) => s.brandId === clientBrand.id);

  const cityIndex = new Map(governorates.map((c) => [c.id, c]));
  const brandIndex = new Map(brands.map((b) => [b.id, b]));
  const skuIndex = new Map(skus.map((s) => [s.id, s]));
  const posIndex = new Map(pos.map((p) => [p.id, p]));
  const channelIndex = new Map(channels.map((c) => [c.id, c]));
  const posmIndex = new Map(posmTypes.map((t) => [t.id, t]));
  const auditorIndex = new Map(auditors.map((a) => [a.id, a]));
  const reasonIndex = new Map(oosReasons.map((r) => [r.id, r]));
  /* SKU → its brand: the join nearly every metric makes. */
  const skuBrand: ReadonlyMap<string, string> = new Map(skus.map((s) => [s.id, s.brandId]));

  const defaults = defaultTargets(market);

  return {
    ...market,
    market,
    trends,
    current,
    currentMonth: contract.currentMonth,
    plannedMonths,
    historicMonths,
    clientBrand,
    clientOwner,
    portfolioBrands,
    clientSkus,
    skuBrand,
    targets: options.targets ?? (() => defaults),

    governorateOf: (id: string) => cityIndex.get(id),
    brandOf: (id: string) => brandIndex.get(id),
    skuOf: (id: string) => skuIndex.get(id),
    posOf: (id: string) => posIndex.get(id),
    channelOf: (id: string) => channelIndex.get(id),
    posmTypeOf: (id: string) => posmIndex.get(id),
    auditorOf: (id: string) => auditorIndex.get(id),
    auditorName: (id: string) => auditorIndex.get(id)?.name ?? "Vemi field team",
    reasonOf: (id: string) => reasonIndex.get(id),

    governorateName: (id: string) => cityIndex.get(id)?.name ?? id,
    brandName: (id: string) => brandIndex.get(id)?.name ?? id,
    skuName: (id: string) => skuIndex.get(id)?.name ?? id,
    channelName: (id: string) => channelIndex.get(id)?.name ?? id,

    districtsIn: (governorateId: string) =>
      districts.filter((d) => d.governorateId === governorateId).map((d) => d.name),

    monthLabel: (id: string) => months.find((m) => m.id === id)?.label ?? id,
  };
}

export type MarketContext = ReturnType<typeof createContext>;

/* Values a module derives once per market (an average shelf price, a
   SKU count per brand) are held against the context they came from. */
export function memoByContext<T>(compute: (ctx: MarketContext) => T): (ctx: MarketContext) => T {
  const held = new WeakMap<MarketContext, T>();
  return (ctx) => {
    if (!held.has(ctx)) held.set(ctx, compute(ctx));
    return held.get(ctx) as T;
  };
}

/* ---------- hydrating a month ----------

   Bundles ship as index tuples against the master lists — the same
   outlet id repeated 19,000 times as a string is what would make the
   payload heavy. Rehydrated once, on first use.

   Not-listed cells are ABSENT from the payload by design: every SKU is
   checked at every audited outlet, so absence is the observation. */
const POSITION: ShelfPosition[] = ["eye", "upper", "lower"];

export function hydrateMonth(market: Market, raw: RawMonth): MonthData {
  const { pos, skus, oosReasons, posmTypes, brands, auditors } = market;
  const posId = (i: number) => pos[i].id;
  const skuId = (i: number) => skus[i].id;

  const cells: Cell[] = raw.matrix.map(([p, k, state, facings, position]) => ({
    posId: posId(p),
    skuId: skuId(k),
    state: state === 1 ? "in-stock" : "out-of-stock",
    facings,
    position: position < 0 ? null : POSITION[position],
  }));

  const gaps: Gap[] = raw.oos.map(([p, k, normalFacings, reason]) => ({
    posId: posId(p),
    skuId: skuId(k),
    normalFacings,
    reasonId: oosReasons[reason].id,
  }));

  const prices: PriceReading[] = raw.prices.map(([p, k, price]) => {
    const sku = skus[k];
    const variance = Math.round(((price - sku.rrp) / sku.rrp) * 1000) / 10;
    return {
      posId: posId(p),
      skuId: sku.id,
      price,
      rrp: sku.rrp,
      variance,
      compliant: Math.abs(variance) <= 5,
    };
  });

  const posmRows: PosmReading[] = raw.posm.map(([p, t, present]) => ({
    posId: posId(p),
    typeId: posmTypes[t].id,
    present: present === 1,
  }));

  const promos: PromoReading[] = raw.promos.map(([p, b, promo, display]) => ({
    posId: posId(p),
    brandId: brands[b].id,
    promo: promo === 1,
    display: display === 1,
  }));

  /* -1 is the payload's "not applicable"; it becomes null here so no
     consumer can average it by accident. */
  const applicable = (v: number) => (v < 0 ? null : v);

  const scores: PosScore[] = raw.scores.map(
    ([p, score, availability, shelfShare, assortment, price, posmPct]) => ({
      posId: posId(p),
      score,
      availability: applicable(availability),
      shelfShare: applicable(shelfShare),
      assortment,
      price: applicable(price),
      posm: applicable(posmPct),
    })
  );

  return {
    month: raw.month,
    audited: raw.audited.map(([p, auditedAt, a]) => ({
      posId: posId(p),
      auditedAt,
      auditorId: auditors[a]?.id ?? "",
    })),
    cells, gaps, prices, posm: posmRows, promos, scores,
  };
}

/* ---------- coverage pace ----------

   Outlets a day so far against outlets a day still needed, and whether
   the first keeps up with the second. "On track" is this arithmetic,
   not a mood. One copy for the dashboard and the report: the report
   divided by the days elapsed unguarded, and on a cycle's first day
   (none elapsed) printed 0 ÷ 0 as "NaN". Both day counts are floored
   at one. */
export function paceOf(
  audited: number,
  remaining: number,
  daysElapsed: number,
  daysRemaining: number
) {
  const soFar = audited / Math.max(1, daysElapsed);
  const needed = remaining / Math.max(1, daysRemaining);
  return {
    perDaySoFar: Math.round(soFar * 10) / 10,
    perDayRequired: Math.round(needed * 10) / 10,
    onTrack: soFar >= needed,
  };
}
