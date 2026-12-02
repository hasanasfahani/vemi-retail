"use client";

/* ONE FINDING, AS A DECISION.

   Four things, in the order a reader uses them: which conversation this
   starts, what was found, how big it is, and over how much of the
   market. Then a way in.

   No paragraph. Somebody scanning a page of these is choosing which one
   to open, not reading. The rule's own sentence, its evidence table and
   its formula are all one click away in the drawer, and every one of
   them was computed — nothing on this card is written here.

   The hero figure is money where the finding has a money value (the
   client's own facing-days, priced at the measured shelf price), with
   the measured quantity beneath it; IQD is the portal's ranking currency
   and the Monthly Report already ranks by it (docs/PORTAL-UX-PLAN.md
   PD2). Anything else leads with what the rule measured, in its own
   unit: facing-days in a rival's shelf, share points and outlet counts
   are not convertible, so they are never turned into an invented
   dinar figure. */

import { count } from "@/lib/format";
import { formatIqd, impactAssumptionShort } from "@/lib/market/economics";
import type { DecisionInsight } from "@/lib/market/insightModel";
import { OUTCOME_LABEL } from "@/lib/market/insightModel";
import { ConfidenceBadge } from "@/components/vemi/ConfidenceBadge";
import { Button, buttonClass } from "@/components/vemi/Button";
import Icon from "@/components/vemi/Icon";

/* Priority is how loud, outcome is what kind of conversation. Both are
   said in one mono tag (the drawer's header chip carries priority as a
   band). In the client portal priority is urgency, so high and medium
   carry the status colour and glyph (red octagon, orange triangle);
   low is not a warning and stays muted. */
const PRIORITY_WORD: Record<DecisionInsight["priorityBand"], string> = {
  high: "High",
  medium: "Medium",
  low: "Low",
};
/* v2.0: priority is a pill (BRAND.md §6), urgency in the status tint
   with its word and glyph; low priority is a neutral Track pill. */
const PRIORITY_TONE: Record<DecisionInsight["priorityBand"], string> = {
  high: "bg-status-critical-tint text-status-critical-text",
  medium: "bg-status-attention-tint text-status-attention-text",
  low: "bg-track text-text-body",
};

/* Stated on any finding that claims a change, and only on those. A
   point-in-time finding makes no claim about time and saying
   "market sample" about it would imply one. */
const BASIS_LABEL: Record<DecisionInsight["comparisonBasis"], string | null> = {
  "point-in-time": null,
  "market-sample": "Market sample",
  "like-for-like": "Like-for-like",
};

/* The impact label leads with its figure ("547,860 contested
   facing-days", "4.7pt of city shelf", "+3.2pt like-for-like"). The
   figure gets the card's large size on a line of its own and the unit
   sits beneath it at body size: at 28px the whole phrase wrapped to
   three lines, broke inside "facing-days", and set every card in a row
   at a different height. */
const LEADING_FIGURE = /^([−+-]?[\d,]+(?:\.\d+)?\s?(?:pts?|%)?)\s+(.+)$/;

function splitImpact(label: string): { figure: string; unit: string } | null {
  const m = LEADING_FIGURE.exec(label);
  return m ? { figure: m[1], unit: m[2] } : null;
}

export default function InsightCard({
  insight,
  onOpen,
  childCount = 0,
}: {
  insight: DecisionInsight;
  /* Opens the detail drawer. Without it the card falls back to the
     rule's own destination, so the card works on a page that has no
     drawer yet. */
  onOpen?: (insight: DecisionInsight) => void;
  /* How many narrower findings this one absorbed — the reader's cue
     that there is a breakdown behind it. */
  childCount?: number;
}) {
  const basis = BASIS_LABEL[insight.comparisonBasis];
  const impact = splitImpact(insight.impact.label);
  const money = insight.money !== null && insight.money > 0 ? insight.money : null;
  /* The count of narrower findings folded in, said only where it adds
     something: "123 outlets behind it" under "123 outlets" said the same
     number twice (docs/PORTAL-UX-PLAN.md C3). */
  const behind = childCount > 0 && childCount !== insight.scope.outlets ? childCount : 0;
  const kicker = `${PRIORITY_WORD[insight.priorityBand]} · ${OUTCOME_LABEL[insight.outcome]}`;

  return (
    /* The whole card opens the finding, like a KPI tile opens its
       measure. The click target is an overlay underneath the content;
       it is hidden from the keyboard and from screen readers because
       the "Open analysis" button below does the same thing and is the
       one that should be announced and tabbed to. */
    <article className="group relative flex min-w-0 flex-col rounded-[24px] bg-surface p-6 transition-shadow hover:shadow-pill">
      {onOpen ? (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden
          onClick={() => onOpen(insight)}
          className="absolute inset-0 z-0 cursor-pointer rounded-lg"
        />
      ) : (
        <a href={insight.cta.href} tabIndex={-1} aria-hidden className="absolute inset-0 z-0 rounded-lg" />
      )}

      {/* The outcome is a neutral mono tag (colour is not a category);
          priority is said in words with its urgency glyph. One line:
          the outlet count moved to the badge row, where it no longer
          pushed this onto a second line on every card. */}
      <div className="pointer-events-none relative z-10 flex min-w-0 items-center gap-2.5" title={kicker}>
        <span className={`inline-flex h-[26px] shrink-0 items-center gap-1.5 rounded-full px-[11px] text-[12.5px] font-medium ${PRIORITY_TONE[insight.priorityBand]}`}>
          {insight.priorityBand !== "low" && (
            <Icon
              name={insight.priorityBand === "high" ? "alert-octagon" : "alert-triangle"}
              size={16}
              className="h-[13px] w-[13px]"
            />
          )}
          {PRIORITY_WORD[insight.priorityBand]}
        </span>
        <span className="min-w-0 truncate whitespace-nowrap text-[13px] font-medium text-text-muted">
          {OUTCOME_LABEL[insight.outcome]}
        </span>
      </div>

      {/* Two lines held open whatever the headline needs, so the
          figures line up across a row instead of stepping. */}
      {/* Only a win is marked. A red arrow on every risk carried no
          information when nearly every finding is one, so the exception
          gets the glyph (green, with its word for screen readers)
          (docs/PORTAL-UX-PLAN.md C3). */}
      <h3 className="pointer-events-none relative z-10 mt-4 flex min-h-[52px] gap-2 text-[18px] font-bold leading-[1.4] tracking-[-0.015em] text-text">
        {insight.direction === "win" && (
          <Icon name="trend" className="mt-1.5 h-4 w-4 text-status-strong-text" label="Win" />
        )}
        <span>{insight.headline}</span>
      </h3>

      {/* The measured quantity, given the weight on the card that it
          has in the finding. */}
      {money !== null ? (
        <p className="pointer-events-none relative z-10 mt-3">
          <span className="tnum block text-[34px] font-bold leading-[1.15] tracking-[-0.03em] text-text">≈{formatIqd(money)} IQD</span>
          <span className="block text-sm text-text-muted">at stake · {insight.impact.label}</span>
        </p>
      ) : impact ? (
        <p className="pointer-events-none relative z-10 mt-3">
          <span className="tnum block text-[34px] font-bold leading-[1.15] tracking-[-0.03em] text-text">{impact.figure}</span>
          <span className="block text-sm text-text-muted">{impact.unit}</span>
        </p>
      ) : (
        <p className="pointer-events-none relative z-10 mt-3 text-lg font-medium text-text">
          {insight.impact.label}
        </p>
      )}

      <div className="pointer-events-none relative z-10 mt-3 flex flex-wrap items-center gap-x-2 gap-y-2 text-sm text-text-muted">
        {/* The count, not the rule's own scope wording, so every card
            prints the same field in the same place. */}
        <span className="text-[13px]">{count(insight.scope.outlets, "outlet")}</span>
        {/* Only the exceptions are badged (PD3): an estimated finding,
            and a money figure, which is modelled from a measured count. */}
        {insight.confidence !== "measured" && (
          <ConfidenceBadge level="estimated" size="sm" className="pointer-events-auto" />
        )}
        {money !== null && (
          <span title={impactAssumptionShort ?? undefined} className="pointer-events-auto">
            <ConfidenceBadge level="estimated" size="sm">Modelled</ConfidenceBadge>
          </span>
        )}
        {basis && <span className="font-medium text-text">{basis}</span>}
        {insight.quality === "limited" && <ConfidenceBadge level="stale" size="sm" className="pointer-events-auto">Limited sample</ConfidenceBadge>}
        {behind > 0 && <span>{count(behind, "outlet")} behind it</span>}
      </div>

      <div className="relative z-10 mt-auto pt-5">
        {onOpen ? (
          <Button variant="soft" size="sm" onClick={() => onOpen(insight)}>
            Open analysis
            <Icon name="arrow-right" size={16} className="h-3.5 w-3.5" />
          </Button>
        ) : (
          <a href={insight.cta.href} className={buttonClass("soft", { size: "sm" })}>
            {insight.cta.label}
            <Icon name="arrow-right" size={16} className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </article>
  );
}
