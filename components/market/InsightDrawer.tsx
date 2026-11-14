"use client";

/* THE WORKING BEHIND ONE FINDING.

   Five things, in the order somebody who has decided to look actually
   wants them: what was found, the sentence the rule states about it,
   the arithmetic, where inside the market it sits, and which doors to
   walk into.

   Nothing here is composed for the drawer. The sentence, the formula
   and the evidence table are all fields the rule filled in when it
   fired; the breakdown is the findings subsumption folded away; the
   outlet list is the finding's own `affected` array joined to the
   filtered view. If a number appears twice on this screen it is the
   same number, read twice from the same place. */

import { LOCALE } from "@/lib/format";
import { useMemo } from "react";
import { useLastPresent } from "@/components/vemi/useLastPresent";
import Drawer from "./ui/Drawer";
import DataTable, { type Column } from "./ui/DataTable";
import Badge from "./ui/Badge";
import type { Tone } from "@/components/vemi/BandChip";
import { OUTCOME_LABEL, followUpBlock, type DecisionInsight } from "@/lib/market/insightModel";
import { insightUrl, mailtoFor } from "@/lib/market/insightShare";
import { issuesFor } from "@/lib/market/issues";
import RequestFollowUp from "./RequestFollowUp";
import { governorateName, channelName, monthLabel } from "@/lib/market/index";
import type { MarketView } from "@/lib/market/filters";

/* Priority as urgency: high red, medium orange, low is not a warning. */
const PRIORITY_BAND: Record<DecisionInsight["priorityBand"], Tone> = {
  high: "critical",
  medium: "attention",
  low: "neutral",
};

/* Only findings that claim a change carry a basis. Labelling a
   point-in-time finding "market sample" would imply a comparison it
   never made. */
const BASIS: Record<DecisionInsight["comparisonBasis"], string | null> = {
  "point-in-time": null,
  "market-sample": "Market sample — the panel rotates, so these are not the same outlets in both periods",
  "like-for-like": "Like-for-like — the same outlets measured at both ends",
};

const QUALITY_NOTE: Record<DecisionInsight["quality"], string> = {
  high: "Counted over enough outlets to hold",
  medium: "Enough to report, with room to move",
  limited: "Few enough outlets that this could move on the next visit",
};

type OutletRow = {
  id: string;
  name: string;
  code: string;
  governorate: string;
  district: string;
  channel: string;
  retailer: string;
};

export default function InsightDrawer({
  insight: selected,
  view,
  childrenFindings: selectedChildren,
  onClose,
  onOpenPos,
}: {
  insight: DecisionInsight | null;
  view: MarketView;
  /* The narrower findings this one absorbed. NOT called `children`:
     Drawer takes real JSX children, and one component holding two
     different meanings of the word is a bug waiting for a refactor. */
  childrenFindings: DecisionInsight[];
  onClose: () => void;
  onOpenPos: (posId: string) => void;
}) {
  /* The finding (and what it absorbed) stays on the panel while it
     slides out: the caller clears its selection the moment it asks to
     close. Keyed by id, so a finding rebuilt each render is the same one. */
  const held = useLastPresent(
    selected ? { insight: selected, childrenFindings: selectedChildren } : null,
    (h) => h.insight.id
  );
  const insight = held?.insight ?? null;
  const childrenFindings = held?.childrenFindings ?? [];

  /* The issue records behind this finding, narrowed to the outlets it
     actually names. RequestFollowUp works in issues rather than in
     outlets, because a request is raised against what was WRONG, not
     against a list of addresses — and the Action Center recomputes its
     figures from those ids under whatever filter is active later. */
  const issues = useMemo(() => {
    if (!insight?.kpi) return [];
    const wanted = new Set(insight.affected);
    return issuesFor(view, insight.kpi).filter((i) => wanted.has(i.posId));
  }, [insight, view]);

  const outlets = useMemo<OutletRow[]>(() => {
    if (!insight) return [];
    const byId = new Map(view.outlets.map((o) => [o.id, o]));
    return insight.affected
      .map((id) => byId.get(id))
      .filter((o): o is NonNullable<typeof o> => Boolean(o))
      .map((o) => ({
        id: o.id,
        name: o.name,
        code: o.code,
        governorate: governorateName(o.governorateId),
        district: o.district,
        channel: channelName(o.channel),
        retailer: o.retailer,
      }));
  }, [insight, view]);

  /* Nothing opened yet: still render the (closed) drawer, so the first
     open is a false → true change base-ui can animate. */
  if (!insight) {
    return (
      <Drawer open={false} onClose={onClose} title="">
        {null}
      </Drawer>
    );
  }

  const columns: Column<OutletRow>[] = [
    {
      id: "name",
      header: "Outlet",
      render: (r) => (
        <span className="block min-w-0">
          <span className="block truncate font-semibold text-text">{r.name}</span>
          <span className="mono block text-xs text-text-muted">{r.code}</span>
        </span>
      ),
      sortValue: (r) => r.name,
      csv: (r) => r.name,
    },
    { id: "governorate", header: "Governorate", render: (r) => r.governorate, sortValue: (r) => r.governorate },
    { id: "district", header: "District", render: (r) => r.district, sortValue: (r) => r.district },
    { id: "channel", header: "Channel", render: (r) => r.channel, sortValue: (r) => r.channel },
    { id: "retailer", header: "Retailer", render: (r) => r.retailer, sortValue: (r) => r.retailer },
  ];

  const basis = BASIS[insight.comparisonBasis];
  const blocked = followUpBlock(insight);

  /* Composed when the reader asks for it, not while rendering. The
     body has to carry an absolute link back to this finding, and the
     server has no address to put in one — building it at render time
     meant the button simply did not exist in the first HTML. */
  const openMail = () => {
    window.location.href = mailtoFor(
      insight,
      view.month,
      insightUrl(insight, window.location.origin)
    );
  };

  return (
    <Drawer
      open={selected !== null}
      onClose={onClose}
      width={720}
      title={insight.headline}
      eyebrow={`${insight.scope.label} · ${monthLabel(view.month)}`}
      badge={<Badge band={PRIORITY_BAND[insight.priorityBand]} label={OUTCOME_LABEL[insight.outcome]} size="sm" />}
      footer={
        <div className="flex flex-wrap items-center gap-2">
          {insight.kpi && !blocked && (
            <RequestFollowUp kpi={insight.kpi} issues={issues} view={view} />
          )}
          <button
            type="button"
            onClick={openMail}
            className="vm-btn vm-btn--secondary vm-btn--sm"
          >
            Email
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="vm-btn vm-btn--secondary vm-btn--sm"
          >
            Print
          </button>
          {blocked && (
            <p className="basis-full text-xs leading-snug text-text-muted">{blocked}</p>
          )}
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        {/* ---------- what was found ---------- */}
        <section>
          <p className="mono text-[22px] font-semibold leading-none tracking-tight text-text">
            {insight.impact.label}
          </p>
          <p className="mt-2.5 max-w-[68ch] text-sm leading-relaxed text-text">
            {insight.detail}
          </p>
          {basis && (
            <p className="mt-2 rounded-md border border-line bg-bg px-3 py-2 text-xs leading-snug text-text-muted">
              {basis}
            </p>
          )}
        </section>

        {/* ---------- the arithmetic ---------- */}
        <section>
          <h3 className=" uppercase font-mono text-xs font-medium tracking-[0.1em] text-text-muted">
            How this was calculated
          </h3>
          <p className="mono mt-1.5 max-w-[76ch] text-xs leading-relaxed text-text-muted">
            {insight.evidence.formula}
          </p>
          <div className="mt-2.5 overflow-x-auto rounded-md border border-line">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="border-b border-line bg-bg">
                  {insight.evidence.table.columns.map((col) => (
                    <th key={col} scope="col" className="px-3 py-1.5 text-left font-semibold text-text-muted">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {insight.evidence.table.rows.map((row, i) => (
                  <tr key={i} className="border-b border-line last:border-0">
                    {row.map((cell, j) => (
                      <td key={j} className="px-3 py-1.5 text-text">
                        {typeof cell === "number" ? cell.toLocaleString(LOCALE) : cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-text-muted">
            {insight.confidence === "measured"
              ? "Counted from field rows."
              : "Projected from a measured gap."}{" "}
            {QUALITY_NOTE[insight.quality]}.
          </p>
        </section>

        {/* ---------- what this finding absorbed ----------

            Only shown when there is something behind it. A market
            finding with 123 outlet-level findings folded in owes the
            reader a way to see them; one that stands alone does not
            need an empty heading explaining that it stands alone. */}
        {childrenFindings.length > 0 && (
          <section>
            <h3 className=" uppercase font-mono text-xs font-medium tracking-[0.1em] text-text-muted">
              The {childrenFindings.length} findings behind it
            </h3>
            <p className="mt-1 max-w-[68ch] text-xs leading-snug text-text-muted">
              Each of these was found separately and says the same thing about one outlet. They
              are here rather than on the page so a single market fact is stated once.
            </p>
            <ul className="mt-2 max-h-[220px] divide-y divide-line overflow-y-auto rounded-md border border-line">
              {childrenFindings.map((child) => (
                <li key={child.id} className="flex items-baseline justify-between gap-3 px-3 py-1.5">
                  <span className="min-w-0 truncate text-xs text-text">{child.headline}</span>
                  <span className="mono shrink-0 text-xs text-text-muted">{child.impact.label}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* ---------- the doors ---------- */}
        {outlets.length > 0 && (
          <section>
            <h3 className=" uppercase font-mono text-xs font-medium tracking-[0.1em] text-text-muted">
              Outlets this touches
            </h3>
            <div className="mt-2">
              <DataTable
                rows={outlets}
                columns={columns}
                rowKey={(r) => r.id}
                dense
                pageSize={10}
                searchable
                searchPlaceholder="Find an outlet…"
                searchText={(r) => `${r.name} ${r.code} ${r.governorate} ${r.district} ${r.retailer}`}
                facets={[
                  { id: "governorate", label: "Governorate", value: (r) => r.governorate },
                  { id: "channel", label: "Channel", value: (r) => r.channel },
                ]}
                onRowClick={(r) => onOpenPos(r.id)}
                exportName={`vemi-${insight.id}-outlets`}
                empty={{ title: "No outlet in the current filter" }}
              />
            </div>
          </section>
        )}
      </div>
    </Drawer>
  );
}
