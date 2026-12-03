"use client";

/* PAGE 9 · Historical Trends.

   The rule this page exists to respect: Vemi audits a ROTATING panel,
   so a movement between two months can be the market changing or the
   sample changing, and only one of those is worth acting on.

   So every chart draws two lines. The solid one is every audited
   outlet — breadth, and the figure the rest of the portal quotes. The
   dashed one is the 400-outlet core panel, the same doors every month,
   and it is the only line where a movement means the market moved. The
   gap between them is itself informative: when they diverge, the
   month's sample is doing some of the talking.

   Nothing here implies the two are interchangeable, and the legend
   says which is which on every chart. */

import { PageHeader } from "@/components/vemi/PageHeader";
import Icon from "@/components/vemi/Icon";
import { asOf, monthShort } from "@/lib/market/asOf";
import { useMemo, useState } from "react";
import PageShell from "@/components/market/PageShell";
import { useTargets } from "@/components/market/useTargets";
import { KPI_NAME } from "@/lib/market/kpiLabels";
import PosDrawer from "@/components/market/PosDrawer";
import { Card, DataTable, EmptyState, StatCard, Tabs, type Column } from "@/components/market/ui";
import Badge from "@/components/market/ui/Badge";
import Delta from "@/components/market/ui/Delta";
import { BETTER } from "@/lib/market/outcome";
import { ChartLegend, TrendChart, MEASURE, SERIES3, threeSeriesRows } from "@/components/market/charts";
import { scoreBand } from "@/components/market/ui/health";
import { repeated, type RepeatedRow } from "@/lib/market/trendsView";
import { posRows } from "@/lib/market/pos";
import { applyFilters, EMPTY_FILTERS, type MarketView } from "@/lib/market/filters";
import {
  brands, clientBrand, contract, loadMonth, monthLabel, trends,
} from "@/lib/market";
import type { MonthData } from "@/lib/market/types";
import type { Targets } from "@/lib/market/settings";
import { useEffect } from "react";

type MeasureId =
  | "score" | "availability" | "shelfShare" | "posm" | "price" | "assortment";

/* Built from the live targets, so a goal edited on the Setup page
   moves the reference line on every chart here too. */
function measuresFor(targets: Targets) {
  return [
    { id: "score" as const, label: KPI_NAME.score, unit: "", target: targets.score },
    { id: "availability" as const, label: KPI_NAME.availability, unit: "%", target: targets.availability },
    { id: "shelfShare" as const, label: KPI_NAME.shelfShare, unit: "%", target: targets.shelfShare },
    { id: "posm" as const, label: KPI_NAME.posm, unit: "%", target: targets.posm },
    { id: "price" as const, label: KPI_NAME.price, unit: "%", target: targets.price },
    { id: "assortment" as const, label: KPI_NAME.assortment, unit: "%", target: targets.assortment },
  ];
}

/* One cycle back — the pair the repeated-outlet section compares. */
const PRIOR = "2026-08";

/* Detection floors: a move smaller than these is within what a change of
   sample alone produces, for the whole market and for the core panel.
   The headline and the tiles read the same floors, so the sentence never
   says "fell 2" beside a tile that says "flat". */
const MARKET_FLOOR = 1.81;
const CORE_FLOOR = 2.66;

/* The core panel is the one comparison series violet may draw, dashed
   (BRAND.md §7), so it never reads as a second market line. */
const CORE = "var(--vm-primary)";

export default function TrendsView() {
  return <PageShell>{(view) => <Trends view={view} />}</PageShell>;
}

function Trends({ view }: { view: MarketView }) {
  const targets = useTargets();
  const MEASURES = useMemo(() => measuresFor(targets), [targets]);
  const [measure, setMeasure] = useState<MeasureId>("score");
  const [prior, setPrior] = useState<MonthData | null>(null);
  const [openPos, setOpenPos] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    loadMonth(PRIOR).then((data) => {
      if (live) setPrior(data);
    });
    return () => {
      live = false;
    };
  }, []);

  const active = MEASURES.find((m) => m.id === measure)!;

  /* The history stops at the month on screen. The trend file also holds
     the cycles still being planned (October, November), and reading its
     last point put November's plan into the headline, the tiles and the
     chart while the page said "As of 21 Sep" (docs/PORTAL-UX-PLAN.md T2).
     The same rule as the dashboard's movement and the Performance page. */
  const { months, market, core } = useMemo(() => {
    const at = trends.months.findIndex((m) => m.id === view.month);
    const end = (at < 0 ? trends.months.length - 1 : at) + 1;
    return {
      months: trends.months.slice(0, end),
      market: trends.market.slice(0, end),
      core: trends.core.slice(0, end),
    };
  }, [view.month]);

  /* The two populations, on one scale. */
  const series = useMemo(
    () =>
      months.map((month, index) => ({
        label: month.short,
        market: market[index]?.[measure] ?? 0,
        core: core[index]?.[measure] ?? 0,
      })),
    [measure, months, market, core]
  );

  /* The one month worth flagging (brand: a single Signal dot, never a
     Signal series): the largest month-on-month move on the CORE panel,
     where the same doors make a move real, and only if it clears the
     core panel's detection floor. */
  const anomaly = useMemo(() => {
    let best: { x: string; move: number } | null = null;
    for (let i = 1; i < series.length; i++) {
      const move = Math.round((series[i].core - series[i - 1].core) * 10) / 10;
      if (Math.abs(move) >= CORE_FLOOR && (!best || Math.abs(move) > Math.abs(best.move))) best = { x: series[i].label, move };
    }
    return best;
  }, [series]);

  /* Brand share over the half — the comparison the brief names. */
  const brandSeries = useMemo(
    () =>
      months.map((month, index) => {
        const point = market[index];
        const row: Record<string, string | number> = { label: month.short };
        for (const brand of brands) row[brand.id] = point?.brandShare[brand.id] ?? 0;
        return row;
      }),
    [months, market]
  );

  const rows = useMemo(() => posRows(view), [view]);
  const priorView = useMemo(
    () => (prior ? applyFilters({ ...EMPTY_FILTERS, month: PRIOR }, prior) : null),
    [prior]
  );
  const repeatedRows = useMemo(
    () => (priorView ? repeated(priorView, view) : []),
    [priorView, view]
  );

  const first = market[0];
  const last = market[market.length - 1];
  const coreFirst = core[0];
  const coreLast = core[core.length - 1];

  const columns: Column<RepeatedRow>[] = [
    {
      id: "name",
      header: "Outlet",
      sortValue: (r) => r.name,
      render: (r) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-text">{r.name}</p>
          <p className="mono truncate text-xs text-text-muted">{r.location}</p>
        </div>
      ),
    },
    {
      id: "before",
      header: monthLabel(PRIOR),
      align: "right",
      sortValue: (r) => r.before,
      render: (r) => <span className="mono text-text-muted">{r.before}</span>,
    },
    {
      id: "after",
      header: monthLabel(view.month),
      align: "right",
      sortValue: (r) => r.after,
      render: (r) => <Badge band={scoreBand(r.after)} label={String(r.after)} size="sm" />,
    },
    {
      id: "delta",
      header: "Change",
      align: "right",
      sortValue: (r) => r.delta,
      csv: (r) => r.delta,
      render: (r) => <Delta value={r.delta} unit="" floor={0} better={BETTER.score} />,
    },
    {
      id: "availability",
      header: "Availability",
      align: "right",
      sortValue: (r) => r.availabilityDelta,
      csv: (r) => r.availabilityDelta,
      render: (r) => (
        <span className="mono text-text">
          {r.availabilityBefore}% → {r.availabilityAfter}%
        </span>
      ),
    },
  ];

  /* ---------- the page's words ---------- */
  const r1 = (n: number) => Math.round(n * 10) / 10;
  const since = `vs ${monthShort(months[0].id)}`;
  const marketMove = r1((last?.[measure] ?? 0) - (first?.[measure] ?? 0));
  const coreMove = r1((coreLast?.[measure] ?? 0) - (coreFirst?.[measure] ?? 0));
  const moved = (n: number, floor: number) =>
    Math.abs(n) < floor ? "held flat" : `${n > 0 ? "rose" : "fell"} ${Math.abs(n)}${active.unit === "%" ? " pts" : ""}`;
  const headline = `${active.label} ${moved(marketMove, MARKET_FLOOR)} across the half; on the same ${contract.corePanel} outlets it ${moved(coreMove, CORE_FLOOR)}.`;
  /* The chart's sentence says what the two lines mean together. It used
     to repeat the page headline word for word (docs/PORTAL-UX-PLAN.md C8). */
  const marketMoved = Math.abs(marketMove) >= MARKET_FLOOR;
  const coreMoved = Math.abs(coreMove) >= CORE_FLOOR;
  const together =
    marketMoved && coreMoved
      ? Math.sign(marketMove) === Math.sign(coreMove)
        ? "The same outlets moved with the whole market, so the movement is the market itself, not a change of sample."
        : "The same outlets moved against the whole market, so the changing sample is doing much of the talking."
      : marketMoved
        ? `On the same ${contract.corePanel} outlets the move stayed inside the noise, so part of the market's ${marketMove > 0 ? "rise" : "fall"} may be the sample changing rather than the market.`
        : coreMoved
          ? `The same ${contract.corePanel} outlets ${moved(coreMove, CORE_FLOOR)} while the whole market held flat: a move the rotating sample is hiding.`
          : "Neither line moved beyond its noise floor across the half.";
  const shares = threeSeriesRows(brandSeries);
  const shareFirst = shares[0];
  const shareLast = shares[shares.length - 1];
  const shareMove = shareFirst && shareLast ? r1(shareLast.portfolio - shareFirst.portfolio) : 0;
  const shareSoWhat = shareLast
    ? `Your portfolio holds ${shareLast.portfolio}% of the shelf, ${shareMove === 0 ? "unchanged" : `${shareMove > 0 ? "up" : "down"} ${Math.abs(shareMove)} pts`} ${since}; ${SERIES3[1].name} holds ${shareLast.competitor}%.`
    : "No shares were measured across the half.";

  const improved = repeatedRows.filter((r) => r.delta > 0).length;
  const worsened = repeatedRows.filter((r) => r.delta < 0).length;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={`${contract.country} · ${contract.category} · ${monthShort(months[0].id)} to ${monthShort(months[months.length - 1].id)}`}
        title={headline}
        description={`${months.length} cycles of the same measures, with the core panel beside the whole market so a moving sample is never mistaken for a moving market.`}
      />
      {/* v2.0: the method note is a Haze panel (the approved trends mockup). */}
      <div className="flex items-start gap-4 rounded-[24px] bg-panel px-6 py-5">
        <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface text-text">
          <Icon name="info" size={20} className="h-[18px] w-[18px]" />
        </span>
        <p className="text-[15px] leading-[1.6] text-text-body">
          Vemi audits a rotating panel, so a month-to-month movement can be the market changing or
          the sample changing. Every chart below draws both: the whole audited market for the level,
          and the {contract.corePanel}-outlet core panel — the same outlets every month — for movement.
          Where the two diverge, the sample is doing some of the talking.
        </p>
      </div>

      <div className="grid gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label={`${active.label}, all audited`}
          value={last?.[measure] ?? 0}
          unit={active.unit}
          target={active.target}
          delta={Math.round(((last?.[measure] ?? 0) - (first?.[measure] ?? 0)) * 10) / 10}
          deltaFloor={MARKET_FLOOR}
          deltaLabel={since}
          large
          trend={series.map((s) => s.market)}
        />
        <StatCard
          label={`${active.label}, core panel`}
          value={coreLast?.[measure] ?? 0}
          unit={active.unit}
          target={active.target}
          delta={Math.round(((coreLast?.[measure] ?? 0) - (coreFirst?.[measure] ?? 0)) * 10) / 10}
          deltaFloor={CORE_FLOOR}
          deltaLabel={since}
          large
          trend={series.map((s) => s.core)}
          trendColor={CORE}
        />
        <StatCard label="Repeated outlets" value={repeatedRows.length} large>
          {/* Improved, declined, unchanged as one bar with the counts
              under it, as on the approved trial. */}
          {repeatedRows.length > 0 && (
            <div className="mt-2">
              <div
                className="flex h-2.5 gap-[3px]"
                role="img"
                aria-label={`${improved} improved, ${worsened} declined, ${repeatedRows.length - improved - worsened} unchanged, between ${monthLabel(PRIOR)} and ${monthLabel(view.month)}`}
              >
                <span className="rounded-full bg-status-strong-fill" style={{ flex: improved }} />
                <span className="rounded-full bg-status-critical-fill" style={{ flex: worsened }} />
                <span className="rounded-full bg-chart-3" style={{ flex: repeatedRows.length - improved - worsened }} />
              </div>
              <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-text-body">
                <span>{improved} improved</span>
                <span>{worsened} declined</span>
                <span>{repeatedRows.length - improved - worsened} unchanged</span>
              </p>
            </div>
          )}
        </StatCard>
      </div>

      <Card
        icon="trend"
        title={active.label}
        lead={`${months.length} cycles, both populations.`}
        soWhat={
          anomaly
            ? `${together} The one move that clears the core panel's floor is ${anomaly.x}, ${anomaly.move > 0 ? "up" : "down"} ${Math.abs(anomaly.move)}.`
            : together
        }
        asOf={asOf(view.month)}
        base={`${last?.outlets ?? 0} outlets · ${contract.corePanel} core`}
        confidence="measured"
        legend={
          <ChartLegend
            items={[
              { id: "market", name: "All audited (breadth)", color: MEASURE, line: true },
              { id: "core", name: `Core panel, same ${contract.corePanel} outlets`, color: CORE, dashed: true },
              { id: "target", name: `Target ${active.target}${active.unit}`, color: "var(--vm-text-muted)", dashed: true },
            ]}
          />
        }
        footnote="The solid blue line states the level. The dashed violet line is the only one where a movement means the market moved rather than the sample. The grey dashed rule with its pill label is the target; a flag marks the single month whose core-panel move clears the detection floor."
      >
        <div className="mb-3">
          <Tabs
            tabs={MEASURES.map((m) => ({ id: m.id, label: m.label }))}
            active={measure}
            onChange={(id) => setMeasure(id as MeasureId)}
          />
        </div>
        <TrendChart
          data={series}
          series={[
            { key: "market", name: "All audited" },
            { key: "core", name: "Core panel", color: CORE, dashed: true },
          ]}
          unit={active.unit}
          height={280}
          target={active.target}
          anomaly={anomaly ? { x: anomaly.x, key: "core" } : undefined}
          label={`${active.label} over six cycles, all audited and core panel, against a ${active.target}${active.unit} target`}
        />
      </Card>

      <Card
        icon="competition"
        title="Brand share across the half"
        lead={`${clientBrand.name} against the rest of the category, all audited outlets.`}
        soWhat={shareSoWhat}
        asOf={asOf(view.month)}
        base="all audited outlets"
        confidence="measured"
        legend={<ChartLegend items={SERIES3.map((x) => ({ id: x.key, name: x.name, color: x.color, line: true }))} />}
        footnote="Market-level shares only. Comparing an individual store month to month is the section below, and nothing else on this page does it."
      >
        <TrendChart
          data={threeSeriesRows(brandSeries)}
          series={SERIES3.map((x) => ({ key: x.key, name: x.name, color: x.color }))}
          unit="%"
          height={300}
        />
      </Card>

      {/* ---------- repeated outlets ---------- */}
      <section>
        <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="mb-4 flex items-center gap-3 text-[26px] font-bold tracking-[-0.02em] text-text max-sm:text-[22px]">
            <span aria-hidden className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-primary-tint text-text">
              <Icon name="swap" size={16} className="h-[17px] w-[17px]" />
            </span>
            Repeated outlets
          </h2>
          <span className="text-[13px] text-text-muted">
            {improved} improved · {worsened} declined · {repeatedRows.length - improved - worsened} unchanged
          </span>
        </div>

        {repeatedRows.length === 0 ? (
          <Card>
            <EmptyState
              title="No outlet appears in both cycles"
              lead="A store-level comparison needs the same outlet audited twice. Widen the filters, or check a month where the core panel is in scope."
            />
          </Card>
        ) : (
          <Card
            padded={false}
            footnote={`Only outlets audited in both ${monthLabel(PRIOR)} and ${monthLabel(view.month)} appear here — the one population where comparing a single store means anything.`}
          >
            <DataTable
              rows={repeatedRows}
              columns={columns}
              rowKey={(r) => r.posId}
              searchable
              searchText={(r) => `${r.name} ${r.location}`}
              searchPlaceholder="Search repeated outlets…"
              defaultSort={{ id: "delta", dir: "desc" }}
              exportName="repeated-outlets"
              pageSize={12}
              onRowClick={(r) => setOpenPos(r.posId)}
            />
          </Card>
        )}
      </section>

      <PosDrawer posId={openPos} view={view} rows={rows} onClose={() => setOpenPos(null)} />
    </div>
  );
}
