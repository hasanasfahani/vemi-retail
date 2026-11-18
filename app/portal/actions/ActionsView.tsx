"use client";

/* PAGE 5 · FOLLOW-UP AUDIT CENTER.

   One question, answered three levels deep:

     which gaps did we ask Vemi to check again, where are they,
     and did they improve?

   This replaced a Kanban with owners, due dates and drag-and-drop.
   That board could say an action was closed; it could not say whether
   closing it changed anything on a shelf, and "closed" is a claim by
   the person who did the work rather than an observation of the
   market. Vemi's value is the observation.

   EVERY NUMBER HERE IS RECOMPUTED from the rows the current filter
   selects — at request, governorate and outlet level. Nothing is
   cached on a request, so narrowing to one SKU moves the baseline, the
   follow-up and the change together rather than leaving a filtered row
   list under an unfiltered headline. */

import Dropdown from "@/components/market/Dropdown";
import { LOCALE, count } from "@/lib/format";
import { PageHeader } from "@/components/vemi/PageHeader";
import { useMemo, useState } from "react";
import PageShell from "@/components/market/PageShell";
import PosDrawer from "@/components/market/PosDrawer";
import FollowUpResult from "@/components/market/FollowUpResult";
import { Card, EmptyState, InfoTip, StatCard, pushToast } from "@/components/market/ui";
import { useFollowUps } from "@/components/market/useFollowUps";
import { useFollowUpMonths } from "@/components/market/useFollowUpMonths";
import { useTargets } from "@/components/market/useTargets";
import { buildRows, isPreliminary, outcomeHeadline, summarise, type FollowUpRow } from "@/lib/market/followUpView";
import {
  CANCEL_REASONS, REQUEST_STATUS, RESULT_LABEL, canCancel, cycleLabel,
  type RequestStatus, type RevisitResult,
} from "@/lib/market/followUp";
import Icon, { type IconName } from "@/components/vemi/Icon";
import { KPI_LABEL, type IssueKpi } from "@/lib/market/issues";
import { clientBrand, contract, monthLabel, months } from "@/lib/market";
import type { MarketView } from "@/lib/market/filters";

const KPIS: IssueKpi[] = ["availability", "shelfShare", "assortment", "price", "posm"];
const RESULTS: RevisitResult[] = ["pending", "improved", "no-change", "worsened", "mixed"];


/* One glyph per stage, so the column scans without colour. */
const STAGE_ICON: Record<RequestStatus, IconName> = {
  requested: "circle",
  scheduled: "clock",
  "in-progress": "workflow",
  completed: "check",
  cancelled: "close",
};

export default function ActionsView() {
  return <PageShell>{(view) => <FollowUpCenter view={view} />}</PageShell>;
}

function FollowUpCenter({ view }: { view: MarketView }) {
  const queue = useFollowUps();
  const targets = useTargets();

  const [kpiFilter, setKpiFilter] = useState<IssueKpi | "">("");
  const [cycleFilter, setCycleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<RequestStatus | "">("");
  const [resultFilter, setResultFilter] = useState<RevisitResult | "">("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [openGov, setOpenGov] = useState<Set<string>>(new Set());
  /* Which outlet is open, and the request it was opened from — the
     drawer needs the request to know which KPI's issues to show and
     which two cycles to compare. */
  const [openPos, setOpenPos] = useState<{ posId: string; requestId: string } | null>(null);

  const requests = useMemo(() => queue.requests ?? [], [queue.requests]);
  const monthIds = useMemo(
    () => requests.flatMap((r) => [r.originMonth, r.cycle]),
    [requests]
  );
  const { months: loaded, ready } = useFollowUpMonths(monthIds, view.filters);

  /* A cycle is complete when it is not the one still being worked. */
  const completeCycles = useMemo(
    () => new Set(months.filter((m) => m.id < contract.currentMonth || m.id === "2026-10").map((m) => m.id)),
    []
  );

  const rows = useMemo(
    () => (ready ? buildRows(requests, loaded, completeCycles) : []),
    [requests, loaded, ready, completeCycles]
  );

  const shown = useMemo(
    () =>
      rows.filter(
        (row) =>
          (kpiFilter === "" || row.kpi === kpiFilter) &&
          (cycleFilter === "" || row.request.cycle === cycleFilter) &&
          (statusFilter === "" || row.status === statusFilter) &&
          (resultFilter === "" || row.result === resultFilter)
      ),
    [rows, kpiFilter, cycleFilter, statusFilter, resultFilter]
  );

  /* The row the open outlet belongs to, so the drawer can be told
     which case it is looking at. */
  const openRow = openPos
    ? rows.find((r) => r.request.id === openPos.requestId) ?? null
    : null;

  const stats = summarise(shown);
  const headline = outcomeHeadline(shown);
  const cycles = [...new Set(rows.map((r) => r.request.cycle))].sort();

  if (queue.loading || !ready) {
    return <div className="h-64 animate-pulse rounded-lg border border-line bg-surface" />;
  }

  const toggle = (set: Set<string>, id: string, apply: (next: Set<string>) => void) => {
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    apply(next);
  };

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={`${contract.country} · ${contract.category} · Follow-up audits`}
        /* Whether the fixes held, not how much revisiting happened
           (docs/PORTAL-UX-PLAN.md J3); the revisit count is the second
           tile. */
        title={headline ?? "No follow-up audit is live yet."}
        description="Gaps you asked Vemi to check again, and whether the fix held. Verification comes only from re-running the rule that raised the request."
      />
      {/* ---------- summary ---------- */}
      {/* Three tiles, each a different question: what is open, how much
          has been revisited, and whether it worked. "Outlets requested"
          and "Outlets scheduled" were the same 236 (docs/PORTAL-UX-PLAN.md
          C4). */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Active requests" value={stats.active} footnote="Raised and not yet complete" />
        <StatCard
          label="Outlets revisited"
          value={stats.posRevisited}
          footnote={`Of ${count(stats.posRequested, "outlet")} requested, reached again and comparable`}
        />
        <StatCard
          label="Results"
          value={`${stats.improved} improved`}
          footnote={`${count(stats.worsened, "request")} worse${
            stats.preliminary ? ` · ${stats.preliminary} still preliminary, on a cycle not yet finished` : ""
          }`}
        />
      </div>

      {/* ---------- local filters ---------- */}
      <Card padded={false}>
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-6 py-4">
          <Select label="KPI" value={kpiFilter} onChange={(v) => setKpiFilter(v as IssueKpi | "")}
            options={KPIS.map((k) => ({ value: k, label: KPI_LABEL[k] }))} />
          <Select label="Cycle" value={cycleFilter} onChange={setCycleFilter}
            options={cycles.map((c) => ({ value: c, label: cycleLabel(c) }))} />
          <Select label="Status" value={statusFilter} onChange={(v) => setStatusFilter(v as RequestStatus | "")}
            options={REQUEST_STATUS.map((s) => ({ value: s.id, label: s.label }))} />
          <Select label="Result" value={resultFilter} onChange={(v) => setResultFilter(v as RevisitResult | "")}
            options={RESULTS.map((r) => ({ value: r, label: RESULT_LABEL[r] }))} />
          <span className="ml-auto flex items-center gap-2">
            <span className="font-mono text-xs text-text-muted">
              {shown.length} of {rows.length} requests
            </span>
            <InfoTip label="How these figures are measured">
              Every figure recalculates from the outlets the current filter selects — request,
              governorate and outlet alike. A result compares the SAME outlets on both sides: if
              37 of 41 requested outlets have been revisited, the baseline is recomputed over
              those 37 rather than carried over from all 41.
              <br />
              <br />
              The significance floor is bootstrapped from each cohort&apos;s own outlets, so a
              smaller group needs a larger move before anything is claimed. That is why a request
              can read Improved while every governorate inside it reads no material change — the
              pooled cohort has more evidence than any part of it.
            </InfoTip>
          </span>
        </div>

        {shown.length === 0 ? (
          <EmptyState
            title="No follow-up matches these filters"
            lead="Clear a filter, or raise a request from a Performance tab."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-line">
                  {["", "KPI / case", "Scope", "Baseline", "Target", "Follow-up", "Status", "Revisit result", ""].map((h, i) => (
                    <th key={i} scope="col" className="whitespace-nowrap px-3 py-2.5 text-left font-mono text-xs font-medium uppercase tracking-[0.1em] text-text-muted">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shown.map((row) => (
                  <RequestRows
                    key={row.request.id}
                    row={row}
                    target={targets[row.kpi]}
                    expanded={expanded.has(row.request.id)}
                    onToggle={() => toggle(expanded, row.request.id, setExpanded)}
                    openGov={openGov}
                    onToggleGov={(id) => toggle(openGov, id, setOpenGov)}
                    onOpenPos={(posId) => setOpenPos({ posId, requestId: row.request.id })}
                    onCancel={(reason) => {
                      queue.cancel(row.request.id, reason);
                      pushToast(`Request cancelled — ${reason.toLowerCase()}.`, "info");
                    }}
                    onShare={() => {
                      const subject = `Vemi follow-up: ${KPI_LABEL[row.kpi]} — ${clientBrand.name}`;
                      const body = [
                        `${KPI_LABEL[row.kpi]} follow-up audit`,
                        `Raised from the ${monthLabel(row.request.originMonth)} audit, checked in ${cycleLabel(row.request.cycle)}.`,
                        `${count(row.scope.affectedPos, "outlet")} affected · ${count(row.scope.issues, "issue")}`,
                        row.cohort.baseline !== null
                          ? `Baseline ${row.cohort.baseline}% against a ${targets[row.kpi]}% target`
                          : `Baseline pending`,
                        `Governorates: ${row.governorates.map((g) => `${g.name} (${g.scope.affectedPos})`).join(", ")}`,
                      ].join("\n");
                      window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
                      pushToast("Opening your mail client — nothing is sent from the portal.", "info");
                    }}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <PosDrawer
        posId={openPos?.posId ?? null}
        view={openRow ? (loaded.get(openRow.request.originMonth)?.view ?? view) : view}
        onClose={() => setOpenPos(null)}
        followUp={
          openRow
            ? {
                kpi: openRow.kpi,
                originMonth: openRow.request.originMonth,
                cycle: openRow.request.cycle,
                origin: loaded.get(openRow.request.originMonth)!,
                cyclePair: loaded.get(openRow.request.cycle) ?? null,
              }
            : undefined
        }
      />
    </div>
  );
}

/* One request, and everything under it. */
function RequestRows({
  row, target, expanded, onToggle, openGov, onToggleGov, onOpenPos, onCancel, onShare,
}: {
  row: FollowUpRow;
  target: number;
  expanded: boolean;
  onToggle: () => void;
  openGov: Set<string>;
  onToggleGov: (id: string) => void;
  onOpenPos: (posId: string) => void;
  onCancel: (reason: string) => void;
  onShare: () => void;
}) {
  const [asking, setAsking] = useState(false);
  const status = REQUEST_STATUS.find((s) => s.id === row.status)!;

  return (
    <>
      <tr className="border-b border-line bg-surface">
        <td className="px-3 py-2.5 align-top">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={expanded}
            aria-label={expanded ? "Collapse" : "Expand"}
            className="rounded-sm p-1 text-text-muted transition-colors hover:bg-bg hover:text-text"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden
              style={{ transform: expanded ? "rotate(90deg)" : "none" }}>
              <path d="M6 3.5 10.5 8 6 12.5" />
            </svg>
          </button>
        </td>
        <td className="px-3 py-2.5 align-top">
          <p className="font-medium text-text">
            {KPI_LABEL[row.kpi]} — {clientBrand.name} gaps
          </p>
          <p className="mono text-xs text-text-muted">
            raised {monthLabel(row.request.originMonth)}
            {row.request.cancelled ? ` · cancelled: ${row.request.cancelled.reason.toLowerCase()}` : ""}
          </p>
        </td>
        <td className="px-3 py-2.5 align-top">
          <p className="mono text-text">{count(row.scope.affectedPos, "outlet")}</p>
          <p className="mono text-xs text-text-muted">{row.scope.issues.toLocaleString(LOCALE)} issues</p>
        </td>
        <td className="px-3 py-2.5 align-top">
          <span className="mono text-text">
            {row.cohort.baseline === null ? "—" : `${row.cohort.baseline}%`}
          </span>
        </td>
        <td className="px-3 py-2.5 align-top">
          <span className="mono text-text-muted">{target}%</span>
        </td>
        <td className="px-3 py-2.5 align-top">
          <span className="text-text">{cycleLabel(row.request.cycle)}</span>
        </td>
        <td className="px-3 py-2.5 align-top">
          {/* A request's status is a stage, not a health band: neutral
              tags with a stage icon (docs/PORTAL-NEUTRAL-PLAN.md §3),
              filled only once the cycle is complete. No status colour. */}
          <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 font-mono text-xs font-medium uppercase tracking-[0.08em] ${
              row.status === "completed"
                ? "bg-primary-tint text-text"
                : row.status === "cancelled"
                  ? "bg-bg text-text-muted"
                  : "border border-line-strong text-text"
            }`}
          >
            <Icon name={STAGE_ICON[row.status]} className="h-3.5 w-3.5" />
            {status.label}
          </span>
        </td>
        <td className="px-3 py-2.5 align-top">
          <FollowUpResult cohort={row.cohort} result={row.result} preliminary={isPreliminary(row)} />
        </td>
        <td className="px-3 py-2.5 align-top">
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={onShare} className="vm-btn vm-btn--secondary vm-btn--sm">
              Share
            </button>
            {canCancel(row.status, row.cohort.matched.length) && (
              <button type="button" onClick={() => setAsking((v) => !v)} className="vm-btn vm-btn--text vm-btn--sm">
                Cancel
              </button>
            )}
          </div>
          {asking && (
            <div className="mt-1.5 flex flex-col gap-1">
              {CANCEL_REASONS.map((reason) => (
                <button key={reason} type="button"
                  onClick={() => { onCancel(reason); setAsking(false); }}
                  className="min-h-8 rounded-sm border border-line px-2 py-1 text-left text-sm text-text transition-colors hover:bg-bg">
                  {reason}
                </button>
              ))}
            </div>
          )}
        </td>
      </tr>

      {expanded && row.cohort.baseline !== null && row.cohort.matched.length > 0 && (
        <tr className="border-b border-line bg-bg/60">
          <td className="px-3 py-2" />
          <td className="px-3 py-2 text-xs text-text-muted" colSpan={8}>
            Compared on the same {count(row.cohort.matched.length, "outlet")}, read at both ends. A
            change smaller than {row.cohort.floor} pts is within what a cohort this size moves by
            chance, and reads as no material change.
            {row.result !== row.cohort.result &&
              " The result is read governorate by governorate, below, so it can differ from the total."}
          </td>
        </tr>
      )}
      {expanded &&
        row.governorates.map((gov) => (
          <GovernorateRows
            key={gov.governorateId}
            gov={gov}
            requestId={row.request.id}
            target={target}
            preliminary={isPreliminary(row)}
            open={openGov.has(`${row.request.id}|${gov.governorateId}`)}
            onToggle={() => onToggleGov(`${row.request.id}|${gov.governorateId}`)}
            onOpenPos={onOpenPos}
          />
        ))}
    </>
  );
}

function GovernorateRows({
  gov, requestId, target, preliminary, open, onToggle, onOpenPos,
}: {
  gov: FollowUpRow["governorates"][number];
  requestId: string;
  target: number;
  preliminary: boolean;
  open: boolean;
  onToggle: () => void;
  onOpenPos: (posId: string) => void;
}) {
  return (
    <>
      <tr className="border-b border-line bg-bg/60">
        <td className="px-3 py-2 align-top" />
        <td className="px-3 py-2 align-top" colSpan={2}>
          <button type="button" onClick={onToggle} aria-expanded={open}
            className="flex items-center gap-1.5 text-left">
            <svg viewBox="0 0 16 16" className="h-3 w-3 text-text-muted" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden
              style={{ transform: open ? "rotate(90deg)" : "none" }}>
              <path d="M6 3.5 10.5 8 6 12.5" />
            </svg>
            <span className="font-medium text-text">{gov.name}</span>
            {gov.capital !== gov.name && (
              <span className="text-xs text-text-muted">{gov.capital}</span>
            )}
            <span className="mono text-xs text-text-muted">
              {count(gov.scope.affectedPos, "outlet")} · {count(gov.scope.issues, "issue")}
            </span>
          </button>
        </td>
        <td className="px-3 py-2 align-top">
          <span className="mono text-text">
            {gov.cohort.baseline === null ? "—" : `${gov.cohort.baseline}%`}
          </span>
        </td>
        <td className="px-3 py-2 align-top"><span className="mono text-text-muted">{target}%</span></td>
        <td className="px-3 py-2 align-top" />
        <td className="px-3 py-2 align-top" />
        <td className="px-3 py-2 align-top" colSpan={2}>
          <FollowUpResult cohort={gov.cohort} result={gov.cohort.result} preliminary={preliminary} compact />
        </td>
      </tr>

      {open &&
        gov.pos.map((pos) => (
          <tr key={`${requestId}|${pos.posId}`} className="border-b border-line">
            <td className="px-3 py-1.5" />
            <td className="px-3 py-1.5" colSpan={2}>
              <button type="button" onClick={() => onOpenPos(pos.posId)}
                className="min-w-0 text-left hover:underline">
                <span className="block truncate text-text">{pos.name}</span>
                <span className="mono block truncate text-xs text-text-muted">
                  {pos.district} · {pos.retailer} · {pos.issues} {pos.issues === 1 ? "issue" : "issues"}
                </span>
              </button>
            </td>
            <td className="px-3 py-1.5">
              <span className="mono text-text">{pos.before === null ? "—" : `${pos.before}%`}</span>
            </td>
            <td className="px-3 py-1.5"><span className="mono text-text-muted">{target}%</span></td>
            <td className="px-3 py-1.5" colSpan={2}>
              {pos.revisited ? (
                <span className="mono text-xs text-text">
                  {pos.after}%
                </span>
              ) : (
                <span className="text-xs text-text-muted">not yet revisited</span>
              )}
            </td>
            <td className="px-3 py-1.5" colSpan={2}>
              {pos.delta === null ? (
                <span className="text-xs text-text-muted">—</span>
              ) : (
                <span
                  className="mono text-xs font-semibold"
                  style={{ color: "var(--vm-text)" }}
                >
                  {pos.delta > 0 ? "+" : ""}
                  {pos.delta} pts
                </span>
              )}
            </td>
          </tr>
        ))}
    </>
  );
}

function Select({
  label, value, onChange, options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  /* "All" is a real option with a sentinel value: an empty string is not
     a value the list can hold. */
  const ALL = "__all";
  return (
    <span className="flex items-center gap-2">
      <span className="vm-label" aria-hidden>{label}</span>
      <Dropdown
        single
        size="sm"
        inlineLabel={false}
        label={label}
        summary={options.find((o) => o.value === value)?.label ?? "All"}
        active={Boolean(value)}
        options={[{ value: ALL, label: "All" }, ...options]}
        selected={[value || ALL]}
        onToggle={(next) => onChange(next === ALL ? "" : next)}
      />
    </span>
  );
}
