/* ============================================================
   THE FOLLOW-UP HIERARCHY.

   Request → Governorate → POS, with every number at every level
   recomputed from the rows the current filter selects. Nothing is
   cached on the request, and that is deliberate: §18 requires a SKU
   filter to move the baseline, the follow-up and the change at all
   three levels, and a request carrying a stored count cannot do it.

   The cost is that this recomputes on every filter change. The
   alternative is a page where the rows say one thing and the totals
   above them say another, which is worse than slow.
   ============================================================ */

import type { MarketView } from "./filters";
import { KPI_LABEL, issuesFor, scopeOf, type IssueKpi, type Scope } from "./issues";
import {
  compareCohort, posKpi, resultAcross, statusOf,
  type Cohort, type FollowUpRequest, type RequestStatus, type RevisitResult,
} from "./followUp";

export type MonthPair = { view: MarketView; full: MarketView };

export type FollowUpPos = {
  posId: string;
  name: string;
  code: string;
  district: string;
  retailer: string;
  channel: string;
  governorateId: string;
  issues: number;
  before: number | null;
  after: number | null;
  delta: number | null;
  revisited: boolean;
};

export type FollowUpGovernorate = {
  governorateId: string;
  name: string;
  capital: string;
  scope: Scope;
  cohort: Cohort;
  pos: FollowUpPos[];
};

export type FollowUpRow = {
  request: FollowUpRequest;
  kpi: IssueKpi;
  scope: Scope;
  cohort: Cohort;
  status: RequestStatus;
  /* The result taken across governorates, so a request whose parts
     disagree reads Mixed rather than an average describing neither. */
  result: RevisitResult;
  governorates: FollowUpGovernorate[];
  /* Has the follow-up cycle's fieldwork started, and has it finished?
     Both are properties of the CYCLE, not of the request. */
  cycleAudited: boolean;
  cycleComplete: boolean;
};

export function buildRows(
  requests: FollowUpRequest[],
  months: Map<string, MonthPair>,
  completeCycles: Set<string>
): FollowUpRow[] {
  const rows: FollowUpRow[] = [];

  for (const request of requests) {
    const origin = months.get(request.originMonth);
    if (!origin) continue;
    const { governorateOf, posOf } = origin.view.ctx;
    const cycle = months.get(request.cycle) ?? null;

    /* Outlet-level filters — governorate, channel, retailer — narrow
       the request itself: an outlet the filter excludes is not part of
       the question being asked. */
    const inScope = new Set(origin.view.outlets.map((p) => p.id));
    const posIds = request.posIds.filter((id) => inScope.has(id));

    /* The issues this request was raised against, recomputed under the
       active filter rather than read off the request. */
    const selected = new Set(posIds);
    const issues = issuesFor(origin.view, request.kpi).filter((i) => selected.has(i.posId));
    const scope = scopeOf(issues);

    const cohort = compareCohort(posIds, request.kpi, origin, cycle);
    const matched = new Set(cohort.matched);

    /* --- governorate level --- */
    const byGov = new Map<string, string[]>();
    for (const posId of posIds) {
      const gov = posOf(posId)?.governorateId;
      if (gov) byGov.set(gov, [...(byGov.get(gov) ?? []), posId]);
    }

    const governorates: FollowUpGovernorate[] = [...byGov.entries()]
      .map(([governorateId, ids]) => {
        const govIssues = issues.filter((i) => i.governorateId === governorateId);
        const gov = governorateOf(governorateId);
        return {
          governorateId,
          name: gov?.name ?? governorateId,
          capital: gov?.capital ?? "",
          scope: scopeOf(govIssues),
          cohort: compareCohort(ids, request.kpi, origin, cycle),
          pos: ids
            .map((posId): FollowUpPos | null => {
              const outlet = posOf(posId);
              if (!outlet) return null;
              const before = posKpi(origin.view, origin.full, posId, request.kpi);
              const after = cycle
                ? posKpi(cycle.view, cycle.full, posId, request.kpi)
                : null;
              return {
                posId,
                name: outlet.name,
                code: outlet.code,
                district: outlet.district,
                retailer: outlet.retailer,
                channel: outlet.channel,
                governorateId,
                issues: govIssues.filter((i) => i.posId === posId).length,
                before,
                after,
                delta:
                  before === null || after === null
                    ? null
                    : Math.round((after - before) * 10) / 10,
                revisited: matched.has(posId),
              };
            })
            .filter((row): row is FollowUpPos => row !== null)
            .sort((a, b) => (b.delta ?? -999) - (a.delta ?? -999)),
        };
      })
      .sort((a, b) => b.scope.affectedPos - a.scope.affectedPos);

    const cycleAudited = Boolean(cycle);
    const cycleComplete = completeCycles.has(request.cycle);

    rows.push({
      request,
      kpi: request.kpi,
      scope,
      cohort,
      status: statusOf(request, cohort.matched.length, cycleAudited, cycleComplete),
      result: resultAcross(governorates.map((g) => g.cohort)),
      governorates,
      cycleAudited,
      cycleComplete,
    });
  }

  return rows;
}

/* ---------- page summary ----------

   Counted from the rows on screen, so it agrees with the table
   underneath it under every filter. */
export function summarise(rows: FollowUpRow[]) {
  const live = rows.filter((r) => r.status !== "cancelled");
  return {
    active: live.filter((r) => r.status !== "completed").length,
    posRequested: live.reduce((s, r) => s + r.cohort.requested.length, 0),
    posScheduled: live
      .filter((r) => r.cycleAudited)
      .reduce((s, r) => s + r.cohort.requested.length, 0),
    posRevisited: live.reduce((s, r) => s + r.cohort.matched.length, 0),
    completed: rows.filter((r) => r.status === "completed").length,
    /* Outcomes, so the page can say whether the fixes held rather than
       only how much revisiting happened (docs/PORTAL-UX-PLAN.md C4). */
    improved: live.filter((r) => r.result === "improved").length,
    worsened: live.filter((r) => r.result === "worsened").length,
    preliminary: live.filter(isPreliminary).length,
  };
}

/* A result claimed before the cycle is finished is PRELIMINARY, and
   saying so is the difference between reporting and guessing. */
export const isPreliminary = (row: FollowUpRow) =>
  row.result !== "pending" && !row.cycleComplete;

/* ---------- the page's headline ----------

   Whether the fixes held, not how much revisiting happened (docs/
   PORTAL-UX-PLAN.md J3, PD10): "All 3 finished fixes held; shelf share
   is slipping in one of the 2 still running." A finished fix held when
   its result is Improved; no material change, worse and mixed did not.
   Null when nothing is live, so the page can say that in its own words. */
export function outcomeHeadline(rows: FollowUpRow[]): string | null {
  const live = rows.filter((r) => r.status !== "cancelled");
  if (live.length === 0) return null;

  const finished = live.filter((r) => r.status === "completed" && r.result !== "pending");
  const running = live.filter((r) => r.status !== "completed");
  const held = finished.filter((r) => r.result === "improved").length;
  const n = finished.length;

  const first =
    n === 0
      ? "no fix has finished yet"
      : held === n
        ? n === 1 ? "the finished fix held" : `all ${n} finished fixes held`
        : held === 0
          ? n === 1 ? "the finished fix did not hold" : `none of the ${n} finished fixes held`
          : `${held} of ${n} finished fixes held`;

  const r = running.length;
  const slipping = running.filter((x) => x.result === "worsened");
  const improving = running.filter((x) => x.result === "improved").length;
  const ofRunning = (k: number) =>
    k === r ? (r === 1 ? "the one still running" : `all ${r} still running`) : `${k} of the ${r} still running`;
  const second =
    r === 0
      ? null
      : slipping.length === 1
        ? `${kpiInSentence(slipping[0].kpi)} is slipping in ${r === 1 ? "the one" : `one of the ${r}`} still running`
        : slipping.length > 1
          ? `${ofRunning(slipping.length)} are slipping`
          : improving > 0
            ? `${ofRunning(improving)} ${improving === 1 ? "is" : "are"} improving so far`
            : r === 1
              ? "the one still running has no result yet"
              : `the ${r} still running have no result yet`;

  const sentence = second ? `${first}; ${second}.` : `${first}.`;
  return sentence[0].toUpperCase() + sentence.slice(1);
}

/* "Shelf share" → "shelf share" mid-sentence; an acronym (POSM) stays. */
const kpiInSentence = (kpi: IssueKpi) =>
  KPI_LABEL[kpi].replace(/^[A-Z][a-z]/, (m) => m.toLowerCase());
