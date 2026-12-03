/* How a figure states its basis (brand copy rules): "As of 21 Sep
   2026" for the cycle in progress, and a comparison that names the
   window it compares against — "vs Aug 2026", never "vs last month"
   (plan D5: the data is monthly, so the named month is the honest
   window). */

import type { MarketContext } from "./context";

const year = (id: string) => id.slice(0, 4);

/** "Aug 2026" */
export function monthShort({ months }: MarketContext, id: string): string {
  const m = months.find((x) => x.id === id);
  return m ? `${m.short} ${year(id)}` : id;
}

/** "2026-09-13" → "13 Sep": a visit date, read the way the copy writes dates
    (docs/PORTAL-UX-PLAN.md W6). "09-13" left the reader to guess the order. */
export function dayMonth({ months }: MarketContext, date: string): string {
  const m = months.find((x) => x.id === date.slice(0, 7));
  const day = Number(date.slice(8, 10));
  return m && day ? `${day} ${m.short}` : date;
}

export function priorMonthId({ months }: MarketContext, id: string): string | null {
  const i = months.findIndex((m) => m.id === id);
  return i > 0 ? months[i - 1].id : null;
}

/** "vs Aug 2026" for the month before `id`. */
export function vsPrior(ctx: MarketContext, id: string = ctx.contract.currentMonth): string {
  const p = priorMonthId(ctx, id);
  return p ? `vs ${monthShort(ctx, p)}` : "vs the prior cycle";
}

/** "Data through 21 Sep 2026" while a cycle is open (v2.0 wording, as on
    the approved trial; it was "As of"); "Aug 2026 cycle" once closed. */
export function asOf(ctx: MarketContext, id: string = ctx.contract.currentMonth): string {
  const { contract, months } = ctx;
  if (id === contract.currentMonth) {
    const m = months.find((x) => x.id === id);
    return `Data through ${contract.daysElapsed} ${m?.short ?? ""} ${year(id)}`;
  }
  return `${monthShort(ctx, id)} cycle`;
}
