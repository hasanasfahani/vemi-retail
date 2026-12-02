"use client";

/* PAGE 1 · Executive Dashboard.

   The order is the argument. A commercial director at Sample
   Beverages opens this to find out how their OWN BRANDS are doing, so
   portfolio health leads. The market KPIs come second because they
   answer a different question — which execution dimension is weak,
   across everything — and a reader needs the first answer before the
   second one means anything. Then what needs attention, then where.

   Audit coverage is still here and still exact, but it is a strip
   rather than a hero: it is what the CONTRACT is judged on, not what
   the business is judged on, and it was taking the most valuable space
   on the page to say so.

   Every figure comes from the same filtered view, so the brand rings,
   the KPI row, the insight cards and the map cannot disagree about
   what is in scope. */

import Dropdown from "@/components/market/Dropdown";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { buttonClass } from "@/components/vemi/Button";
import PageShell from "@/components/market/PageShell";
import { useTargets } from "@/components/market/useTargets";
import BrandHealthCard from "@/components/market/BrandHealthCard";
import GovernorateHealthCard from "@/components/market/GovernorateHealthCard";
import KpiCard from "@/components/market/KpiCard";
import CoverageStrip from "@/components/market/CoverageStrip";
import InsightCard from "@/components/market/InsightCard";
import PosDrawer from "@/components/market/PosDrawer";
import MarketMap, { type MapPoint } from "@/components/market/map/MarketMap";
import MapLegend from "@/components/market/map/legend";
import { InfoTip } from "@/components/market/ui";
import SectionHead from "@/components/market/SectionHead";
import Icon from "@/components/vemi/Icon";
import { PageHeader } from "@/components/vemi/PageHeader";
import { AlertChip } from "@/components/vemi/AlertChip";
import { ChartCard } from "@/components/vemi/ChartCard";
import { asOf, vsPrior, monthShort, priorMonthId } from "@/lib/market/asOf";
import { RankedBars } from "@/components/market/charts";
import { scoreBand, rateBand, type Band } from "@/components/market/ui/health";
import { LIMITED_OUTLETS, topCards, type DecisionInsight } from "@/lib/market/insightModel";
import InsightDrawer from "@/components/market/InsightDrawer";
import WatchEye from "@/components/market/WatchEye";
import { KPI_NAME } from "@/lib/market/kpiLabels";
import { useDecisions } from "@/components/market/useDecisions";
import {
  isPortfolio, portfolioHealth, portfolioScore, BAND_WORD,
} from "@/lib/market/brandHealth";
import { governorateHealth } from "@/lib/market/governorateHealth";
import {
  EMPTY_FILTERS, FILTER_KEYS, applyFilters, filtersToQuery, kpiMovement, kpiReadings,
  type KpiKey, type MarketView,
} from "@/lib/market/filters";
import { count, fmt, possessive } from "@/lib/format";
import {
  governorateName, clientBrand, contract, loadMonth, monthLabel, trends,
  paceOf,
} from "@/lib/market";
import type { MonthData } from "@/lib/market/types";
import type { Targets } from "@/lib/market/settings";

/* The measures a reader can colour the map and rank the governorates by.
   One list, used by both, so the two sections always offer the same
   vocabulary — and built from the LIVE targets, so editing a goal on
   the Setup page rebands the map and the city bars with it. */
/* Deliberately a subset of the watchlist's own KPI names, so a bar in
   the governorate chart can be pinned by passing the metric straight
   through — no second vocabulary to keep in step with the first. */
type MetricId = "score" | "availability" | "shelfShare" | "posm" | "price";

function metricsFor(targets: Targets) {
  return [
    { id: "score" as const, label: KPI_NAME.score, unit: "", target: targets.score },
    { id: "availability" as const, label: KPI_NAME.availability, unit: "%", target: targets.availability },
    { id: "shelfShare" as const, label: KPI_NAME.shelfShare, unit: "%", target: targets.shelfShare },
    { id: "posm" as const, label: KPI_NAME.posm, unit: "%", target: targets.posm },
    { id: "price" as const, label: KPI_NAME.price, unit: "%", target: targets.price },
  ];
}

/* What each headline figure actually counts. Written out because a
   rate without its denominator is a number a reader has to take on
   trust — and because two of these are the exact questions this build
   got wrong at least once. */
const EXPLAIN: Record<string, React.ReactNode> = {
  availability: (
    <>
      Of the {clientBrand.name} lines an outlet <strong>lists</strong>, the share found in stock
      on the visit. The denominator is listings, never outlets: a shop that never carried 2.25L
      has not run out of it, and counting it as a failure would turn a range decision into a
      supply problem.
    </>
  ),
  shelfShare: (
    <>
      {clientBrand.name} facings as a share of every facing measured in the fixture — competitors
      included. The target is the contracted par; holding more than par earns no extra credit in
      the execution score, because shelf beyond the agreement does not offset an empty one
      elsewhere.
    </>
  ),
  assortment: (
    <>
      How much of the range each outlet carries, measured against what its own channel is
      expected to stock — six SKUs in a hypermarket, three in a grocery. Judging a corner shop
      against the hypermarket standard would invent a failure nobody can fix.
    </>
  ),
  price: (
    <>
      The share of {clientBrand.name} price readings within 5% of the recommended price, in
      either direction. Above list is a volume risk and below list is a margin risk, so the two
      are counted together here and separated on the Pricing tab.
    </>
  ),
  posm: (
    <>
      Of the point-of-sale material types <strong>checked</strong> at an outlet, the share found
      in place. Coolers, stands and displays are only checked in formats that can take them, so a
      corner shop is not marked down for lacking a floor stand.
    </>
  ),
  score: (
    <>
      One composite, weighted{" "}
      <strong>availability 30 · shelf 25 · assortment 20 · price 15 · POSM 10</strong>, with each
      measure taken across every reading in view, exactly as the tiles beside it report them. Shelf
      is scored against the contracted par, and shelf and assortment are capped at their targets
      so surplus in one cannot pay for a gap in another. The governorate cards, the watchlist and
      the trend history use the same calculation, so a governorate&apos;s card and this tile
      filtered to it always agree.
      <br />
      <br />
      It is a triage device, not a diagnosis: two outlets can both score 82 for entirely
      different reasons, which is why every score on this page is shown beside the component
      holding it down. A component with nothing to measure at an outlet is excluded and the
      weights renormalise.
    </>
  ),
  movement: (
    <>
      Movement is judged against a bootstrapped detection floor — the smallest change this panel
      can actually resolve. Anything below it reads <strong>flat</strong> rather than being given
      a direction, because Vemi audits a rotating panel and a small swing is usually the sample
      moving rather than the market.
    </>
  ),
};

export default function ExecutiveView() {
  return (
    <PageShell>
      {(view, _search, data) => <Dashboard view={view} data={data} />}
    </PageShell>
  );
}

function Dashboard({ view, data }: { view: MarketView; data: MonthData }) {
  const targets = useTargets();
  const METRICS = useMemo(() => metricsFor(targets), [targets]);
  const [mapMetric, setMapMetric] = useState<MetricId>("score");
  const [governorateMetric, setGovernorateMetric] = useState<MetricId>("score");
  const [openPos, setOpenPos] = useState<string | null>(null);
  const [openInsight, setOpenInsight] = useState<DecisionInsight | null>(null);

  const report = useDecisions(view);

  /* The per-outlet figures behind each headline. An average of 87%
     can describe a steady market or a split one, and the status chip
     is where that difference becomes visible. */
  const spread = useMemo(() => {
    const of = (key: "availability" | "shelfShare" | "assortment" | "price" | "posm") =>
      view.scores.map((s) => s[key]).filter((v): v is number => v !== null);
    return {
      availability: of("availability"),
      shelfShare: of("shelfShare"),
      assortment: of("assortment"),
      price: of("price"),
      posm: of("posm"),
    };
  }, [view]);

  /* The cycle before the one on screen, for every movement figure on
     the page: the KPI tiles, the brand rings and the city cards. It
     follows the month filter, so a reader looking at August is shown
     August against July, not August against itself. The rows are
     fetched rather than shipped, so the cards state a level first and
     gain their delta a moment later. */
  const priorId = priorMonthId(view.month);
  const [loaded, setLoaded] = useState<MonthData | null>(null);
  useEffect(() => {
    if (!priorId) return;
    let live = true;
    loadMonth(priorId).then((held) => {
      if (live) setLoaded(held);
    });
    return () => {
      live = false;
    };
  }, [priorId]);
  const prior = priorId && loaded?.month === priorId ? loaded : null;

  /* Brand health is computed WITHOUT the brand and SKU filters, and
     deliberately so: the section is the company's portfolio, and a
     filter narrowed to one brand should focus it, not delete the other
     three. Outlet-level filters — city, channel, retailer — still
     apply, because narrowing WHERE you are looking is exactly what
     they are for. */
  const portfolioView = useMemo(
    () => applyFilters({ ...view.filters, brands: [], skus: [] }, data),
    [view.filters, data]
  );
  const priorPortfolioView = useMemo(
    () =>
      prior
        ? applyFilters({ ...view.filters, brands: [], skus: [], month: prior.month }, prior)
        : null,
    [view.filters, prior]
  );
  /* City health is the client's own execution, so it keeps whatever
     brand filter is set — unlike the portfolio section, which is about
     the company's brands and cannot be narrowed to one of them. */
  const priorView = useMemo(
    () => (prior ? applyFilters({ ...view.filters, month: prior.month }, prior) : null),
    [view.filters, prior]
  );

  const health = useMemo(
    () => portfolioHealth(portfolioView, priorPortfolioView),
    [portfolioView, priorPortfolioView]
  );

  /* Which brand the global filter has singled out, if it is one of the
     company's own. A rival selected there leaves this section alone —
     "portfolio health" must not quietly become a competitor's, and its
     price compliance would be judged against a list price Sample
     Beverages does not set. */
  const focusBrand =
    view.filters.brands.length === 1 && isPortfolio(view.filters.brands[0])
      ? view.filters.brands[0]
      : null;
  const rivalSelected =
    view.filters.brands.length > 0 && view.filters.brands.every((id) => !isPortfolio(id));

  const focused = focusBrand ? health.filter((h) => h.brandId === focusBrand) : health;
  const companyScore = useMemo(() => portfolioScore(health), [health]);

  /* Governorates take the SAME composite, but shelf is scored against the
     contracted par rather than as conversion: this is one brand across
     several places, so the par is exactly the right yardstick. */
  const governorateHealthRows = useMemo(
    () => governorateHealth(view, priorView),
    [view, priorView]
  );

  /* Coverage is recomputed against the filter, not read off the
     contract: a Baghdad-filtered dashboard must say how much of
     BAGHDAD has been covered, or the ring is quietly answering a
     different question than the one on screen. */
  const coverage = useMemo(
    () => ({
      audited: view.posCount,
      contracted: view.inScopeCount,
      pct: view.coveragePct,
      remaining: view.notAuditedCount,
      daysRemaining: contract.daysRemaining,
      ...paceOf(view.posCount, view.notAuditedCount),
    }),
    [view]
  );

  /* Each tile's reading, with "nothing measured in this scope" kept
     apart from zero, and its movement against the SAME scope a cycle
     earlier. Both used to come from the national trend line, so a
     Baghdad tile showed Baghdad's level beside Iraq's movement. */
  const readings = useMemo(() => kpiReadings(view), [view]);
  const movement = useMemo(
    () => kpiMovement(readings, priorView ? kpiReadings(priorView) : null),
    [readings, priorView]
  );

  /* The closed cycles before this one, ending on the tile's own
     figure, for the sparklines. Market breadth, not the core panel:
     these tiles state levels, and levels come from every outlet
     audited. A trend line exists for the whole market, one
     governorate or one channel; any narrower scope has no line, so the
     tile shows none rather than borrowing the national one. Planned
     cycles are never drawn: the line stops at the month on screen. */
  const series = useMemo(() => {
    const f = view.filters;
    const narrowed = f.retailers.length > 0 || f.brands.length > 0 || f.skus.length > 0;
    const line = narrowed
      ? null
      : f.governorates.length === 0 && f.channels.length === 0
        ? trends.market
        : f.governorates.length === 1 && f.channels.length === 0
          ? trends.byGovernorate[f.governorates[0]]
          : f.channels.length === 1 && f.governorates.length === 0
            ? trends.byChannel[f.channels[0]]
            : null;
    const closed = (line ?? []).filter((p) => p.month < view.month);
    const of = (key: KpiKey) => {
      const now = readings[key];
      return line && now !== null ? [...closed.map((p) => p[key]), now] : [];
    };
    return {
      score: of("score"),
      availability: of("availability"),
      shelfShare: of("shelfShare"),
      assortment: of("assortment"),
      price: of("price"),
      posm: of("posm"),
    };
  }, [view, readings]);

  const points = useMemo<MapPoint[]>(() => {
    const scoreById = new Map(view.scores.map((s) => [s.posId, s]));
    return view.outlets.flatMap((outlet) => {
      const score = scoreById.get(outlet.id);
      if (!score) return [];
      /* An outlet with nothing to measure on this metric is left OFF
         the map rather than pinned at zero — a red marker for "we have
         no reading here" is a lie in the most visible place on the
         page. */
      const value = score[mapMetric];
      if (value === null) return [];
      const metric = METRICS.find((m) => m.id === mapMetric)!;
      return [
        {
          id: outlet.id,
          name: outlet.name,
          lat: outlet.lat,
          lng: outlet.lng,
          value: Math.round(value * 10) / 10,
          band:
            mapMetric === "score" ? scoreBand(value) : rateBand(value, metric.target),
          meta: `${outlet.district}, ${governorateName(outlet.governorateId)}`,
        },
      ];
    });
  }, [view, mapMetric, METRICS]);

  const bandCounts = useMemo(() => {
    const counts: Record<Band, number> = { strong: 0, average: 0, attention: 0, critical: 0 };
    for (const p of points) counts[p.band] += 1;
    return counts;
  }, [points]);

  /* The comparison reads the governorate cards' own figures rather
     than averaging outlet scores itself. It used to take the mean of
     per-outlet scores, a different statistic from the card composite,
     so the same city could be 85 and fourth on its card and 83.3 and
     first in the bars beneath it. Now the composite, its components and
     the KPI tiles share one definition each. */
  const governorateRows = useMemo(() => {
    const metric = METRICS.find((m) => m.id === governorateMetric)!;
    return governorateHealthRows
      .map((row) => {
        const value =
          governorateMetric === "score"
            ? row.score
            : governorateMetric === "shelfShare"
              ? row.share
              : row.components.find((c) => c.id === governorateMetric)?.score ?? 0;
        return {
          id: row.governorateId,
          label: row.name,
          value,
          outlets: row.outlets,
          band: governorateMetric === "score" ? scoreBand(value) : rateBand(value, metric.target),
        };
      })
      .sort((a, b) => b.value - a.value);
  }, [governorateHealthRows, governorateMetric, METRICS]);

  const metricOf = (id: MetricId) => METRICS.find((m) => m.id === id)!;

  /* ---------- the page's words, computed from the same view ----------
     The title states the decision (brand copy: lead with the finding,
     not the name of the page); the one alert names the worst problem
     and where it is. Nothing here is written by hand per month. */
  const scopeName =
    view.filters.governorates.length === 1 ? governorateName(view.filters.governorates[0]) : contract.country;
  const kpiGaps = (
    [
      { id: "availability", label: KPI_NAME.availability, value: readings.availability, target: targets.availability, unit: "%" },
      { id: "shelfShare", label: KPI_NAME.shelfShare, value: readings.shelfShare, target: targets.shelfShare, unit: "%" },
      { id: "assortment", label: KPI_NAME.assortment, value: readings.assortment, target: targets.assortment, unit: "%" },
      { id: "price", label: KPI_NAME.price, value: readings.price, target: targets.price, unit: "%" },
      { id: "posm", label: KPI_NAME.posm, value: readings.posm, target: targets.posm, unit: "%" },
    ] as const
  )
    /* A measure with no reading in this scope has no gap to rank. */
    .flatMap((k) => (k.value === null ? [] : [{ ...k, value: k.value }]))
    .map((k) => ({ ...k, gap: Math.round((k.target - k.value) * 10) / 10 }))
    /* Ranked by the gap relative to its own target, so a 7-point miss
       on a 95 target and a 7-point miss on a 40 target are not equal. */
    .sort((a, b) => b.gap / b.target - a.gap / a.target);
  const worst = kpiGaps[0];
  const headline =
    worst && worst.gap > 0
      ? `${worst.label} is ${count(worst.gap, "pt")} short of target in ${scopeName}, the widest gap this cycle.`
      : `Every execution measure is at or above target in ${scopeName}.`;

  const criticalByGov = new Map<string, number>();
  for (const sc of view.scores) {
    if (scoreBand(sc.score) !== "critical") continue;
    const gov = view.outlets.find((o) => o.id === sc.posId)?.governorateId;
    if (gov) criticalByGov.set(gov, (criticalByGov.get(gov) ?? 0) + 1);
  }
  const criticalTotal = [...criticalByGov.values()].reduce((a, b) => a + b, 0);
  const worstGov = [...criticalByGov.entries()].sort((a, b) => b[1] - a[1])[0];
  /* Where the critical outlets are, in words that survive a count of
     one and a view already narrowed to one governorate (where naming it
     again says nothing). */
  const worstGovName = worstGov ? governorateName(worstGov[0]) : "";
  const singleGov = view.filters.governorates.length === 1;
  const criticalWhere =
    !worstGov || singleGov
      ? ""
      : criticalByGov.size > 1
        ? `, ${fmt(worstGov[1])} in ${worstGovName}`
        : criticalTotal === 1
          ? `, in ${worstGovName}`
          : `, all in ${worstGovName}`;
  const basis = `${asOf(view.month)} · ${count(view.posCount, "outlet")}`;
  /* Below the insight rules' own floor for "limited", a tile still
     states its figure but says the sample is thin (plan D4). */
  const limited = view.posCount < LIMITED_OUTLETS;
  const deltaLabel = vsPrior(view.month);

  const mapMetricDef = metricOf(mapMetric);
  const mapSoWhat =
    bandCounts.critical > 0
      ? `${fmt(bandCounts.critical)} of ${count(points.length, "outlet")} ${bandCounts.critical === 1 ? "is" : "are"} critical on ${mapMetricDef.label.toLowerCase()}${
          worstGov && mapMetric === "score" && !singleGov
            ? criticalByGov.size > 1
              ? `; ${worstGovName} holds ${fmt(worstGov[1])} of them`
              : bandCounts.critical === 1
                ? `, in ${worstGovName}`
                : `, all of them in ${worstGovName}`
            : ""
        }.`
      : `No outlet is critical on ${mapMetricDef.label.toLowerCase()}; ${
          bandCounts.attention === 0
            ? "none needs attention"
            : `${fmt(bandCounts.attention)} ${bandCounts.attention === 1 ? "needs" : "need"} attention`
        }.`;

  const compareDef = metricOf(governorateMetric);
  /* The composite is a whole number on its card; rates hold one
     decimal, fixed, so a column never reads 83 above 83.2. */
  const compareDigits = governorateMetric === "score" ? 0 : 1;
  const shown = (v: number) => `${fmt(v, compareDigits)}${compareDef.unit}`;
  const lowest = governorateRows[governorateRows.length - 1];
  const highest = governorateRows[0];
  const compareGap = lowest ? Math.abs(Math.round((compareDef.target - lowest.value) * 10) / 10) : 0;
  const compareSoWhat =
    governorateRows.length > 1 && lowest && highest
      ? `${lowest.label} is lowest on ${compareDef.label.toLowerCase()} at ${shown(lowest.value)}, ${count(compareGap, "pt")} ${lowest.value < compareDef.target ? "below" : "above"} the ${compareDef.target}${compareDef.unit} target; ${highest.label} leads at ${shown(highest.value)}.`
      : governorateRows.length === 1 && highest
        ? `${highest.label} is the only governorate in this view, at ${shown(highest.value)} against the ${compareDef.target}${compareDef.unit} target.`
        : "No governorate has audited outlets in this view.";

  /* ---------- nothing audited in this scope ----------
     An empty view used to render the whole dashboard over zeros: a
     headline 95 pts short, six Critical tiles, coverage "on track" at
     0 / 0. It now says what is missing and offers the way out. */
  if (view.posCount === 0) {
    const filtered = FILTER_KEYS.some((k) => view.filters[k].length > 0);
    const cycle = monthLabel(view.month);
    const title = !filtered
      ? `No outlet has been audited in ${cycle} yet`
      : view.inScopeCount === 0
        ? "No outlet matches these filters"
        : `No outlet in this view has been audited in ${cycle} yet`;
    const lead = !filtered
      ? `The cycle covers ${count(view.inScopeCount, "contracted outlet")}. Figures appear here as the first audits are submitted.`
      : view.inScopeCount === 0
        ? "No outlet in the panel fits this combination of governorate, channel and retailer, so there is nothing to measure. Remove a filter or start again."
        : `${count(view.inScopeCount, "outlet")} ${view.inScopeCount === 1 ? "matches" : "match"} these filters, and none has been audited this cycle, so there is nothing to measure yet.`;
    return (
      <PageHeader
        eyebrow={`${scopeName} · ${contract.category} · ${monthShort(view.month)}`}
        title={title}
        description={lead}
        actions={
          <>
            {filtered && (
              <Link
                href={`/portal${filtersToQuery({ ...EMPTY_FILTERS, month: view.filters.month })}`}
                className={buttonClass("secondary")}
              >
                Reset filters
              </Link>
            )}
            {/* Last cycle only helps where there are outlets to have
                audited; a filter that matches none matches none then too. */}
            {priorId && view.inScopeCount > 0 && (
              <Link
                href={`/portal${filtersToQuery({ ...view.filters, month: priorId })}`}
                className={buttonClass(filtered ? "text" : "secondary")}
              >
                See {monthShort(priorId)}
              </Link>
            )}
          </>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-6">
        <PageHeader
          eyebrow={`${scopeName} · ${contract.category} · ${monthShort(view.month)}`}
          title={headline}
          description={`Where ${contract.clientShort} is winning and losing the shelf across ${count(view.posCount, "audited outlet")}, and what to fix first.`}
        />
        {criticalTotal > 0 && (
          <div>
            <AlertChip band="critical">
              Critical · {count(criticalTotal, "outlet")}
              {criticalWhere}
            </AlertChip>
          </div>
        )}
      {/* ---------- A · coverage, demoted to a strip ---------- */}
      <CoverageStrip
        {...coverage}
        info={
          <InfoTip label="How coverage is measured">
            Outlets audited against the outlets the current filter selects — not against the
            national contract — so a filtered view answers the question it appears to ask.{" "}
            <strong>On track</strong> is arithmetic, not a mood: the rate achieved so far against
            the rate the remaining days require.
          </InfoTip>
        }
      />
      </div>

      {/* The PRD's order, with the decisions third (docs/PORTAL-UX-PLAN.md
          J1, PD8): A coverage → B market health → C what needs attention →
          portfolio brand health → D the map → E market comparison, with
          the governorate cards as its detail. The decisions used to sit
          below the brand cards, about 1,800 px down. */}
      {/* ---------- B · market health ---------- */}
      <section>
        <SectionHead
          icon="dashboard"
          title="Market health"
          lead="Which execution dimension is weak, across everything audited."
          info={
            <InfoTip label="How these figures are measured" align="left">
              Each tile is a rate over what was actually observed this cycle across{" "}
              {count(view.posCount, "audited outlet")}, with the target drawn on the track
              and through the trend. {EXPLAIN.movement}
            </InfoTip>
          }
        />
        {/* Hero row: the three measures the business is judged on, at the
            brand's 56px. The rest sit in a compact row beneath. */}
        <div className="grid gap-[18px] lg:grid-cols-3">
          <KpiCard size="hero" limited={limited} basis={basis} deltaLabel={deltaLabel} explain={EXPLAIN.availability} label={KPI_NAME.availability} value={readings.availability} target={targets.availability} trend={series.availability} spread={spread.availability} watch={{ kpi: "availability", month: view.month }} delta={movement.availability} deltaFloor={1.73} href="/portal/performance?tab=availability" />
          <KpiCard size="hero" limited={limited} basis={basis} deltaLabel={deltaLabel} explain={EXPLAIN.shelfShare} label={KPI_NAME.shelfShare} value={readings.shelfShare} target={targets.shelfShare} trend={series.shelfShare} spread={spread.shelfShare} watch={{ kpi: "shelfShare", month: view.month }} delta={movement.shelfShare} deltaFloor={1.81} href="/portal/performance?tab=shelf" />
          <KpiCard size="hero" limited={limited} basis={basis} deltaLabel={deltaLabel} isScore explain={EXPLAIN.score} label={KPI_NAME.score} value={readings.score} unit="" target={targets.score} trend={series.score} watch={{ kpi: "score", month: view.month }} delta={movement.score} deltaFloor={1.8} band={readings.score === null ? undefined : scoreBand(readings.score)} href="/portal/performance" />
        </div>
        <div className="mt-[18px] grid gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
          <KpiCard limited={limited} basis={basis} deltaLabel={deltaLabel} explain={EXPLAIN.assortment} label={KPI_NAME.assortment} value={readings.assortment} target={targets.assortment} trend={series.assortment} spread={spread.assortment} watch={{ kpi: "assortment", month: view.month }} delta={movement.assortment} deltaFloor={1.8} href="/portal/performance?tab=assortment" />
          <KpiCard limited={limited} basis={basis} deltaLabel={deltaLabel} explain={EXPLAIN.price} label={KPI_NAME.price} value={readings.price} target={targets.price} trend={series.price} spread={spread.price} watch={{ kpi: "price", month: view.month }} delta={movement.price} deltaFloor={1.8} href="/portal/performance?tab=pricing" />
          <KpiCard limited={limited} basis={basis} deltaLabel={deltaLabel} explain={EXPLAIN.posm} label={KPI_NAME.posm} value={readings.posm} target={targets.posm} trend={series.posm} spread={spread.posm} watch={{ kpi: "posm", month: view.month }} delta={movement.posm} deltaFloor={1.8} href="/portal/performance?tab=posm" />
        </div>
      </section>

      {/* ---------- C · what needs attention ---------- */}
      <section>
        <SectionHead
          icon="flag"
          title="What needs attention"
          lead="The findings to act on first, each from a named rule with a stated threshold."
          info={
            <InfoTip label="How findings are chosen and ranked" align="left">
                Every card comes from a named rule with a stated formula and a threshold it had to
                clear to appear at all. Ranking weighs three measured things: how large the finding
                is by its own rule&rsquo;s scale, how much of the market&rsquo;s trading weight it
                touches, and how strong the evidence behind it is. No card is chosen by hand. The
                board takes one finding per rule, so it cannot fill with five versions of the same
                stockout.
            </InfoTip>
          }
          actions={
            <Link href="/portal/insights" className={buttonClass("secondary")}>
              All {count(report.cards.length, "finding")}
              <Icon name="arrow-right" size={16} />
            </Link>
          }
        />
        <div className="grid gap-[18px] md:grid-cols-2 xl:grid-cols-3">
          {topCards(report, 3).map((insight) => (
            <InsightCard
              key={insight.id}
              insight={insight}
              onOpen={setOpenInsight}
              childCount={report.children.get(insight.id)?.length ?? 0}
            />
          ))}
        </div>
      </section>

      {/* ---------- portfolio brand health ---------- */}
      <section>
        <SectionHead
          icon="bars"
          title="Portfolio brand health"
          lead={`${possessive(contract.clientShort)} own brands on the portal's composite score.`}
          info={
            <InfoTip label="How this is scored" align="left">
                Each brand takes the portal&apos;s own composite — availability 30, shelf 25,
                assortment 20, price 15, POSM 10.{" "}
                <strong className="font-semibold text-text">Shelf is scored as conversion</strong>{" "}
                here: the share of facings a brand holds against the share of shelf slots it is
                listed in. Judging Brand D&apos;s 4% against {clientBrand.name}&apos;s 40% par
                would rate a small brand as failing for being small, which is size rather than
                health. POSM is recorded per outlet, not per brand, so each brand takes the material
                compliance of the outlets that stock it.
            </InfoTip>
          }
          actions={
            <>
              <p className="flex items-baseline gap-2 rounded-full bg-surface px-4 py-1.5 shadow-pill">
                <span className="text-[13px] font-medium text-text-muted">Portfolio</span>
                <span className="text-[24px] font-bold leading-8 tabular-nums tracking-[-0.02em] text-text">{companyScore}</span>
                <span className="text-xs text-text-muted">/ 100</span>
              </p>
            </>
          }
        />

        {rivalSelected && (
          <p className="mb-6 rounded-[14px] bg-panel px-4 py-3 text-sm text-text">
            This section covers {possessive(contract.clientShort)} own brands, so the brand filter is not
            applied to it — a competitor&apos;s price compliance would be judged against a list
            price this company does not set. Every other section still follows the filter.
          </p>
        )}

        <div
          className={`grid gap-[18px] ${
            focusBrand ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2 xl:grid-cols-4"
          }`}
        >
          {focused.map((row) => (
            <BrandHealthCard
              key={row.brandId}
              health={row}
              deltaLabel={priorId ? deltaLabel : null}
              focused={focusBrand === row.brandId}
              size={focusBrand ? 148 : 128}
              watch={
                <WatchEye
                  kpi="shelfShare"
                  scope={{ brandId: row.brandId }}
                  value={row.share}
                  target={targets.shelfShare}
                  month={view.month}
                  size="sm"
                />
              }
            />
          ))}

          {/* Focused on one brand: keep the rest of the house visible
              as a compact list, because a portfolio manager narrowing
              to Brand C has not stopped owning the other three. */}
          {focusBrand && (
            <div className="flex min-w-0 flex-col rounded-lg border border-line bg-surface p-6 sm:col-span-1 lg:col-span-2">
              <h3 className="vm-label">The rest of the portfolio</h3>
              <ul className="mt-2 flex flex-col">
                {health
                  .filter((row) => row.brandId !== focusBrand)
                  .map((row) => (
                    <li
                      key={row.brandId}
                      className="flex items-center gap-2.5 border-b border-line py-2 last:border-0"
                    >
                      <span className="min-w-0 flex-1 truncate text-sm text-text">
                        {row.name}
                      </span>
                      <span className="mono text-xs text-text-muted">
                        {row.weakest.label} {row.weakest.display}
                      </span>
                      <span className="mono w-[30px] shrink-0 text-right text-sm font-semibold text-text">
                        {row.score}
                      </span>
                      <span className="w-[92px] shrink-0 text-right text-xs text-text-muted">
                        {BAND_WORD[row.band]}
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          )}
        </div>

      </section>

      {/* ---------- D · where it is happening ---------- */}
      <ChartCard
        icon="pin"
        title="Where it is happening"
        soWhat={mapSoWhat}
        howToRead="Each point is one audited outlet, placed inside its district rather than surveyed to the street. Colour is the outlet's band on the chosen measure: green strong, yellow average, orange needs attention, red critical. A cluster takes how its outlets typically score and is ringed in red when any of them is critical; hover it for the count. Outlets with nothing to measure on the chosen metric are left off rather than shown at zero. Measured: counted by an auditor on the visit, not estimated."
        asOf={asOf(view.month)}
        base={count(points.length, "outlet")}
        actions={<MetricSwitch value={mapMetric} onChange={setMapMetric} metrics={METRICS} />}
      >
        <div className="mb-3">
          <MapLegend counts={bandCounts} />
        </div>
        <MarketMap
          points={points}
          unit={metricOf(mapMetric).unit}
          onSelect={setOpenPos}
          height={440}
          bandOf={(value) =>
            mapMetric === "score"
              ? scoreBand(value)
              : rateBand(value, metricOf(mapMetric).target)
          }
        />
      </ChartCard>

      {/* ---------- E · market comparison ---------- */}
      <ChartCard
        icon="competition"
        title="Market comparison"
        soWhat={compareSoWhat}
        howToRead={`Each governorate's ${compareDef.label.toLowerCase()} on the same definition as its card below and the KPI tiles, so the three always agree; the dark tick on each bar marks the ${compareDef.target}${compareDef.unit} target. Coverage differs by governorate, so one with fewer audited outlets carries a wider margin of error than its bar suggests. Measured: counted by an auditor on the visit, not estimated.`}
        asOf={asOf(view.month)}
        base={count(view.posCount, "outlet")}
        actions={<MetricSwitch value={governorateMetric} onChange={setGovernorateMetric} metrics={METRICS} />}
        table={{
          columns: ["Governorate", compareDef.label, "Audited outlets"],
          numeric: [false, true, true],
          rows: governorateRows.map((r) => [r.label, shown(r.value), fmt(r.outlets)]),
        }}
      >
        <RankedBars
          rows={governorateRows.map((row) => ({
            id: row.id,
            label: row.label,
            value: row.value,
            meta: count(row.outlets, "audited outlet"),
            watch: (
              <WatchEye
                kpi={governorateMetric}
                scope={{ governorateId: row.id }}
                value={row.value}
                target={metricOf(governorateMetric).target}
                month={view.month}
                size="sm"
              />
            ),
          }))}
          max={100}
          par={metricOf(governorateMetric).target}
          unit={metricOf(governorateMetric).unit}
          digits={compareDigits}
        />
      </ChartCard>

      {/* ---------- E · its detail, governorate by governorate ---------- */}
      <section>
        <SectionHead
          icon="pin"
          title="Market health by governorate"
          lead="The detail behind the comparison: each governorate's composite, its main gap and how much of it was audited."
          info={
            <InfoTip label="How this is scored" align="left">
              Governorates take the same composite as the brands — availability 30, shelf 25, assortment
              20, price 15, POSM 10 — but shelf is scored against the contracted{" "}
              {targets.shelfShare}% par rather than as conversion. This is one brand across several
              places, so the par is the right yardstick: {clientBrand.name} holding less than it
              should in a city is a real shortfall, not an artefact of that city&apos;s size.
            </InfoTip>
          }
        />
        <div className="grid gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
          {governorateHealthRows.map((row) => (
            <GovernorateHealthCard
              key={row.governorateId}
              health={row}
              deltaLabel={priorId ? deltaLabel : null}
              watch={
                <WatchEye
                  kpi="score"
                  scope={{ governorateId: row.governorateId }}
                  value={row.score}
                  target={targets.score}
                  month={view.month}
                  size="sm"
                />
              }
            />
          ))}
        </div>
      </section>

      <InsightDrawer
        insight={openInsight}
        view={view}
        childrenFindings={openInsight ? report.children.get(openInsight.id) ?? [] : []}
        onClose={() => setOpenInsight(null)}
        onOpenPos={setOpenPos}
      />
      <PosDrawer posId={openPos} view={view} onClose={() => setOpenPos(null)} />
    </div>
  );
}

function MetricSwitch({
  value, onChange, metrics,
}: {
  value: MetricId;
  onChange: (id: MetricId) => void;
  metrics: { id: MetricId; label: string }[];
}) {
  /* The portal's own dropdown rather than the browser's, so it opens,
     reads and answers the keyboard like every other list here
     (docs/PORTAL-UX-PLAN.md K2). */
  return (
    <Dropdown
      single
      size="sm"
      inlineLabel={false}
      label="Measure"
      summary={metrics.find((m) => m.id === value)?.label ?? ""}
      active={false}
      options={metrics.map((m) => ({ value: m.id, label: m.label }))}
      selected={[value]}
      onToggle={(id) => onChange(id as MetricId)}
    />
  );
}
