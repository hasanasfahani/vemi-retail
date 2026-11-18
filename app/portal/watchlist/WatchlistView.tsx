"use client";

/* PAGE · Watchlist — the figures somebody asked to keep an eye on.

   This is not the follow-up queue and the difference matters. A
   follow-up sends people back into the field: it costs money, it has a
   cycle, and its result is a matched-cohort comparison with its own
   detection floor. A watch costs nothing. It is a bookmark on a number,
   and its only job is to answer "what has happened since I pinned
   this?"

   ONE TABLE, NOT A STACK OF CARDS. The first version gave each watch
   its own panel, and it read as a stack of unrelated objects: the
   figures never lined up, so comparing two watches meant reading two
   layouts, and the page could not be sorted, searched or exported.
   These rows are all the same shape — a measure, a scope, four
   numbers and a state — which is the definition of a table. It uses
   the same one every other list in the portal uses, so it sorts,
   filters and exports without inventing anything. */

import { PageHeader } from "@/components/vemi/PageHeader";
import { contract } from "@/lib/market";
import { useEffect, useMemo } from "react";
import Link from "next/link";
import PageShell from "@/components/market/PageShell";
import { useWatchlist } from "@/components/market/useWatchlist";
import { Card, StatCard, EmptyState, Badge, Delta, DataTable, type Column } from "@/components/market/ui";
import type { Tone } from "@/components/vemi/BandChip";
import {
  WATCH_BETTER, WATCH_FLOOR_PT, WATCH_KPI_LABEL, WATCH_KPI_UNIT, WATCH_STATE_LABEL,
  markSuggestionsOffered, saveWatches, scopeLabel, scopeMatches, suggestWatches,
  suggestionsOffered, watchState, watchValue,
  type Watch, type WatchState,
} from "@/lib/market/watchlist";
import { monthLabel } from "@/lib/market";
import { activeCount, type MarketView } from "@/lib/market/filters";
import { count } from "@/lib/format";

const STATE_BAND: Record<WatchState, Tone> = {
  reached: "strong",
  improving: "average",
  flat: "attention",
  slipping: "critical",
  "out-of-scope": "neutral",
};

type Row = {
  watch: Watch;
  measure: string;
  scope: string;
  unit: string;
  current: number | null;
  state: WatchState;
  gap: number | null;
  moved: number | null;
};

export default function WatchlistView() {
  return <PageShell>{(view) => <Watchlist view={view} />}</PageShell>;
}

function Watchlist({ view }: { view: MarketView }) {
  const { watches, ready, remove } = useWatchlist();

  /* A first visit starts with the off-target measures, once
     (docs/PORTAL-UX-PLAN.md J5). Only from the whole market in the
     current cycle: a first visit made while filtered to one city would
     otherwise pin that city's readings as if they were the market's,
     so the offer waits for an unfiltered visit. A reader who already
     pinned something has found the eye and gets no suggestions. */
  useEffect(() => {
    if (!ready || suggestionsOffered()) return;
    if (activeCount(view.filters) > 0) return;
    if (watches.length > 0) {
      markSuggestionsOffered();
      return;
    }
    /* Spent only once something was offered: a cycle with nothing
       audited, or with every measure on target, leaves the offer for a
       later visit. */
    const picks = suggestWatches(view);
    if (picks.length === 0) return;
    markSuggestionsOffered();
    saveWatches(picks);
  }, [ready, view, watches.length]);

  const rows = useMemo<Row[]>(
    () =>
      watches.map((watch) => {
        const inScope = scopeMatches(watch.scope, view);
        const current = inScope ? watchValue(watch, view) : null;
        return {
          watch,
          measure: WATCH_KPI_LABEL[watch.kpi],
          scope: scopeLabel(watch.scope),
          unit: WATCH_KPI_UNIT[watch.kpi],
          current,
          state: watchState(watch, current, inScope),
          gap: current === null ? null : Math.round((watch.target - current) * 10) / 10,
          moved: current === null ? null : Math.round((current - watch.baseline) * 10) / 10,
        };
      }),
    [watches, view]
  );

  const reached = rows.filter((r) => r.state === "reached").length;
  const slipping = rows.filter((r) => r.state === "slipping").length;
  const suggested = rows.filter((r) => r.watch.suggested).length;
  /* Day one: everything here was suggested this cycle and nothing has
     had time to move, so "none is moving away" would be true and say
     nothing. */
  const dayOne =
    suggested === rows.length && rows.every((r) => r.watch.baselineMonth === view.month);

  const columns: Column<Row>[] = [
    {
      id: "measure",
      header: "Watching",
      render: (r) => (
        <span className="block min-w-0">
          <span className="block truncate font-semibold text-text">{r.measure}</span>
          <span className="block truncate text-xs text-text-muted">{r.scope}</span>
          {r.watch.suggested && (
            /* One word: "off target" is what Still to go already shows,
               and the longer tag widened the column until Stop watching
               fell off the card at 1280px. */
            <span
              title="Suggested because it was off target when you first opened this page"
              className="mt-1 inline-flex whitespace-nowrap rounded-full border border-dashed border-line-strong px-2 py-0.5 text-xs text-text-muted"
            >
              Suggested
            </span>
          )}
        </span>
      ),
      sortValue: (r) => `${r.measure} ${r.scope}`,
      csv: (r) => `${r.measure} · ${r.scope}`,
    },
    {
      id: "now",
      header: "Now",
      align: "right",
      render: (r) =>
        r.current === null ? (
          <span className="text-text-muted">—</span>
        ) : (
          <span className="mono font-semibold text-text">
            {r.current}
            {r.unit}
          </span>
        ),
      sortValue: (r) => r.current ?? -1,
      csv: (r) => r.current ?? "",
    },
    {
      id: "pinned",
      header: "When pinned",
      align: "right",
      render: (r) => (
        <span className="block">
          <span className="mono block text-text">
            {r.watch.baseline}
            {r.unit}
          </span>
          <span className="block text-xs text-text-muted">
            {monthLabel(r.watch.baselineMonth)}
          </span>
        </span>
      ),
      sortValue: (r) => r.watch.baseline,
      csv: (r) => r.watch.baseline,
    },
    {
      id: "since",
      header: "Since",
      align: "right",
      render: (r) =>
        r.moved === null ? (
          <span className="text-text-muted">—</span>
        ) : (
          /* The market's own bootstrapped floor is 1.81pt. Movement
             inside it is reported as flat rather than dressed up. */
          <Delta value={r.moved} unit={r.unit ? "pt" : ""} floor={WATCH_FLOOR_PT} better={WATCH_BETTER[r.watch.kpi]} />
        ),
      sortValue: (r) => r.moved ?? 0,
      csv: (r) => r.moved ?? "",
    },
    {
      id: "target",
      header: "Target",
      align: "right",
      render: (r) => (
        <span className="mono text-text">
          {r.watch.target}
          {r.unit}
        </span>
      ),
      sortValue: (r) => r.watch.target,
      csv: (r) => r.watch.target,
    },
    {
      id: "togo",
      header: "Still to go",
      align: "right",
      render: (r) =>
        r.gap === null || r.gap <= 0 ? (
          <span className="text-text-muted">—</span>
        ) : (
          <span className="mono text-text">
            {r.gap}
            {r.unit || " to go"}
          </span>
        ),
      sortValue: (r) => r.gap ?? -1,
      csv: (r) => (r.gap !== null && r.gap > 0 ? r.gap : ""),
    },
    {
      id: "state",
      header: "State",
      render: (r) => <Badge band={STATE_BAND[r.state]} label={WATCH_STATE_LABEL[r.state]} size="sm" />,
      sortValue: (r) => WATCH_STATE_LABEL[r.state],
      csv: (r) => WATCH_STATE_LABEL[r.state],
    },
    {
      id: "action",
      header: "Action",
      align: "right",
      render: (r) => (
        <button
          type="button"
          onClick={() => remove(r.watch.id)}
          className="vm-btn vm-btn--secondary vm-btn--sm"
        >
          Stop watching
        </button>
      ),
    },
  ];

  if (!ready) {
    return (
      <Card>
        <EmptyState title="Reading your watchlist…" />
      </Card>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={`${contract.country} · ${contract.category} · Watchlist`}
        title="Nothing is on the watchlist yet."
        description="Pin any figure with its eye and it lands here with the reading it had on the day."
      />
      <Card>
        <EmptyState
          title="Pin a figure to start"
          lead="Anywhere a figure is shown — a KPI tile, a brand card, a row in a chart — there is an eye. Click it and the figure lands here with the reading it had on the day, so this page can tell you what has changed since."
        />
        <div className="flex flex-wrap justify-center gap-3 pb-6">
          <Link href="/portal" className="vm-btn vm-btn--primary">
            Open the dashboard
          </Link>
          <Link href="/portal/performance" className="vm-btn vm-btn--secondary">
            Open Performance
          </Link>
        </div>
      </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={`${contract.country} · ${contract.category} · Watchlist`}
        title={
          dayOne
            ? `Your watchlist starts with ${count(rows.length, "figure")} that ${rows.length === 1 ? "is" : "are"} off target this cycle.`
            : slipping > 0
              ? `${slipping} of ${rows.length} watched figures are moving away from target.`
              : `None of your ${rows.length} watched figures is moving away from target.`
        }
        description="The figures you pinned, with the reading they had on the day and what has happened since."
      />
      {suggested > 0 && (
        <p className="rounded-md bg-primary-tint px-4 py-3 text-sm text-text">
          {`${suggested === 1 ? "The figure marked Suggested was" : `The ${suggested} figures marked Suggested were`} below target when you first opened this page, so ${suggested === 1 ? "it is" : "they are"} here to show what changes. Remove any you don't need with Stop watching, or pin more with the eye on any figure.`}
        </p>
      )}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Watching"
          value={rows.length}
          footnote={suggested > 0 ? "Figures you pinned, plus suggestions" : "Figures you pinned"}
        />
        <StatCard
          label="At target"
          value={reached}
          band={reached > 0 ? "strong" : undefined}
          footnote="Already where you asked them to be"
        />
        <StatCard
          label="Moving away"
          value={slipping}
          band={slipping > 0 ? "critical" : undefined}
          footnote={`Down more than ${WATCH_FLOOR_PT}pt since they were pinned`}
        />
      </div>

      <Card
        padded={false}
        footnote="A watch is a bookmark on a figure, not a request for fieldwork — nothing here sends anyone back to an outlet. To do that, raise a follow-up audit from a Performance tab. Where a row reads Outside the current filter, the filters above have narrowed the market away from what that watch asks about, so there is no figure to show."
      >
        <DataTable
          rows={rows}
          columns={columns}
          rowKey={(r) => r.watch.id}
          searchable
          searchPlaceholder="Find a watch…"
          searchText={(r) => `${r.measure} ${r.scope}`}
          facets={[
            { id: "state", label: "State", value: (r) => WATCH_STATE_LABEL[r.state] },
            { id: "measure", label: "Measure", value: (r) => r.measure },
          ]}
          defaultSort={{ id: "togo", dir: "desc" }}
          exportName={`vemi-watchlist-${view.month}`}
          empty={{ title: "No watch matches this filter" }}
        />
      </Card>
    </div>
  );
}
