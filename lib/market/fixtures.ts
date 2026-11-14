/* ============================================================
   WORST-CASE DATA SWITCH (development only).

   The demo payload was built to look good: names fit on a line, counts
   never sit at 1, every cycle has audits in it. This file reshapes that
   same payload at the load boundary so the portal can be checked
   against the data it will actually meet:

     ?data=worst   long brand, SKU, outlet, retailer and auditor names,
                   an Arabic competitor name, a client name ending in "s",
                   and facings at three times the shipped counts (so
                   impact figures run to seven digits; shares unchanged)
     ?data=empty   the first day of a cycle: no outlet audited yet
     ?data=one     one audited outlet, one day left, one follow-up
     ?data=demo    the payload as shipped (clears the switch)

   The choice is kept in sessionStorage so a reload or a page change
   keeps it, and only applies on /portal routes, so the marketing site
   is never served a reshaped payload. In a production build `mode` is
   always "demo" and every shaper returns its input untouched.

   Every shaper returns the SAME shape as the JSON it is given: the
   worst case enters through the same door as the demo data, never by
   editing a component. The bar that flips it is
   components/portal/DevDataBar.tsx.
   ============================================================ */

import type { Market, Trends } from "./types";

export const DATA_MODES = ["demo", "worst", "empty", "one"] as const;
export type DataMode = (typeof DATA_MODES)[number];

export const DATA_PARAM = "data";
const STORAGE_KEY = "vemi.devData";

const isMode = (v: string | null): v is DataMode =>
  v !== null && (DATA_MODES as readonly string[]).includes(v);

function readMode(): DataMode {
  if (process.env.NODE_ENV === "production") return "demo";
  if (typeof window === "undefined") return "demo";
  if (!window.location.pathname.startsWith("/portal")) return "demo";
  try {
    const fromUrl = new URLSearchParams(window.location.search).get(DATA_PARAM);
    if (isMode(fromUrl)) {
      if (fromUrl === "demo") sessionStorage.removeItem(STORAGE_KEY);
      else sessionStorage.setItem(STORAGE_KEY, fromUrl);
      return fromUrl;
    }
    const held = sessionStorage.getItem(STORAGE_KEY);
    return isMode(held) ? held : "demo";
  } catch {
    return "demo";
  }
}

/* Read once, when the data module first loads. The payload is built
   from it at import time, so switching takes a full reload. */
export const dataMode: DataMode = readMode();

/* ---------- the raw month, as the payload ships it ---------- */

export type RawMonth = {
  month: string;
  audited: [number, string, number][];
  matrix: [number, number, number, number, number][];
  oos: [number, number, number, number][];
  prices: [number, number, number][];
  posm: [number, number, number][];
  promos: [number, number, number, number][];
  scores: [number, number, number, number, number, number, number][];
};

/* The one outlet the `one` view keeps: the first core outlet audited
   this cycle with a reading on every component, so each tile and card
   has something to show. Resolved against the shipped current month. */
let oneOutletIndex: number | null = null;

export function pickOneOutlet(current: RawMonth, market: Market): number {
  if (oneOutletIndex !== null) return oneOutletIndex;
  const row =
    current.scores.find((s) => market.pos[s[0]]?.core && s.slice(2).every((v) => v >= 0)) ??
    current.scores[0];
  oneOutletIndex = row ? row[0] : 0;
  return oneOutletIndex;
}

/* ---------- worst-case names ----------

   Each is something a real Iraqi market produces, not filler: a long
   product-line name, a local brand written in Arabic, a retailer's
   registered trading name, a four-part auditor name next to a
   one-word one. Spread across different rows, the way real data mixes
   them, rather than stacked on the first. */
const WORST_BRANDS: Record<string, string> = {
  "mountain-dew": "Mountain Dew Code Red Zero Sugar",
  "7up": "7UP Free",
  "rc-cola": "آر سي كولا",
};

const WORST_RETAILER: [string, string] = ["Al Rasheed", "Al Rasheed Hypermarkets & General Trading Co."];

const WORST_AUDITORS: Record<string, string> = {
  "aud-2": "Abdul-Rahman Mohammed Hussein Al-Jubouri",
  "aud-3": "Ali",
};

function worstMarket(m: Market): Market {
  const brands = m.brands.map((b) => (WORST_BRANDS[b.id] ? { ...b, name: WORST_BRANDS[b.id] } : b));
  const renamed = new Map(m.brands.map((b) => [b.id, b.name]));
  const skus = m.skus.map((s) => {
    const next = WORST_BRANDS[s.brandId];
    const before = renamed.get(s.brandId);
    return next && before ? { ...s, name: s.name.replace(before, next) } : s;
  });
  const [oldRetailer, newRetailer] = WORST_RETAILER;
  const pos = m.pos.map((p, i) => {
    const retailer = p.retailer === oldRetailer ? newRetailer : p.retailer;
    /* Every ninth outlet trades under its full registered name; every
       thirteenth under a single word. */
    const name =
      i % 9 === 4
        ? `${p.district} Hypermarket & Wholesale Trading Co., 14th of Ramadan Street Branch`
        : i % 13 === 6
          ? "Noor"
          : p.name;
    return { ...p, retailer, name };
  });
  return {
    ...m,
    contract: { ...m.contract, client: "Baghdad Soft Drinks Industries Company" },
    brands,
    skus,
    pos,
    retailers: m.retailers.map((r) => (r === oldRetailer ? newRetailer : r)),
    auditors: m.auditors.map((a) => (WORST_AUDITORS[a.id] ? { ...a, name: WORST_AUDITORS[a.id] } : a)),
  };
}

function emptyMarket(m: Market): Market {
  const c = m.contract;
  const days = m.months.find((x) => x.id === c.currentMonth)?.days ?? 30;
  return {
    ...m,
    contract: {
      ...c,
      visitedThisMonth: 0,
      coveragePct: 0,
      remaining: c.contractedPos,
      daysElapsed: 0,
      daysRemaining: days,
    },
  };
}

function oneMarket(m: Market, keep: string): Market {
  const c = m.contract;
  const days = m.months.find((x) => x.id === c.currentMonth)?.days ?? 30;
  return {
    ...m,
    contract: {
      ...c,
      visitedThisMonth: 1,
      coveragePct: Math.round((1 / c.contractedPos) * 1000) / 10,
      remaining: c.contractedPos - 1,
      daysElapsed: days - 1,
      daysRemaining: 1,
    },
    followUps: m.followUps.slice(0, 1).map((f) => ({ ...f, pos: [keep] })),
  };
}

/* ---------- shapers, applied in lib/market/index.ts ---------- */

export function shapeMarket(m: Market, current: RawMonth): Market {
  switch (dataMode) {
    case "worst":
      return worstMarket(m);
    case "empty":
      return emptyMarket(m);
    case "one":
      return oneMarket(m, m.pos[pickOneOutlet(current, m)].id);
    default:
      return m;
  }
}

/* For `empty` and `one`, only the CURRENT cycle is reshaped. History
   stays as shipped: on the
   first day of a cycle last month's audits still exist, and a single
   outlet this month is still compared against a full panel last month
   — which is exactly the comparison the portal has to handle. */
export function shapeMonth(raw: RawMonth, isCurrent: boolean, market: Market, shipped: RawMonth): RawMonth {
  /* Worst case: a large-format panel holding three times the facings.
     Every facing count scales by the same factor, so every share and
     rate is unchanged and only the absolute figures grow — which is
     what pushes an insight's "contested facing-days" past a million. */
  if (dataMode === "worst") {
    return {
      ...raw,
      matrix: raw.matrix.map(([p, k, state, facings, position]) => [p, k, state, facings * 3, position]),
      oos: raw.oos.map(([p, k, normal, reason]) => [p, k, normal * 3, reason]),
    };
  }
  if (!isCurrent || dataMode === "demo") return raw;
  if (dataMode === "empty") {
    return { month: raw.month, audited: [], matrix: [], oos: [], prices: [], posm: [], promos: [], scores: [] };
  }
  const p = pickOneOutlet(shipped, market);
  return {
    month: raw.month,
    audited: raw.audited.filter((r) => r[0] === p),
    matrix: raw.matrix.filter((r) => r[0] === p),
    oos: raw.oos.filter((r) => r[0] === p),
    prices: raw.prices.filter((r) => r[0] === p),
    posm: raw.posm.filter((r) => r[0] === p),
    promos: raw.promos.filter((r) => r[0] === p),
    scores: raw.scores.filter((r) => r[0] === p),
  };
}

/* Trends are history and stay as shipped, except the current cycle's
   point, which has to agree with the reshaped month about how many
   outlets it covers. */
export function shapeTrends(t: Trends, currentMonth: string): Trends {
  if (dataMode !== "empty" && dataMode !== "one") return t;
  const outlets = dataMode === "empty" ? 0 : 1;
  const fix = (line: Trends["market"]) =>
    line.map((p) => (p.month === currentMonth ? { ...p, outlets } : p));
  return { ...t, market: fix(t.market), core: fix(t.core) };
}
