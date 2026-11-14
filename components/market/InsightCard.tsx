"use client";

/* ONE FINDING, AS A DECISION.

   Four things, in the order a reader uses them: which conversation this
   starts, what was found, how big it is, and over how much of the
   market. Then a way in.

   No paragraph. Somebody scanning a page of these is choosing which one
   to open, not reading. The rule's own sentence, its evidence table and
   its formula are all one click away in the drawer, and every one of
   them was computed — nothing on this card is written here.

   The hero figure is whatever the rule actually measured, in the unit
   the rule measured it in. Facing-days and share points are not
   convertible, so the card states the unit rather than normalising
   findings into a single invented score. */

import { count } from "@/lib/format";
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
const PRIORITY_TONE: Record<DecisionInsight["priorityBand"], string> = {
  high: "text-status-critical-text",
  medium: "text-status-attention-text",
  low: "text-text-muted",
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
  const kicker = `${PRIORITY_WORD[insight.priorityBand]} · ${OUTCOME_LABEL[insight.outcome]}`;

  return (
    /* The whole card opens the finding, like a KPI tile opens its
       measure. The click target is an overlay underneath the content;
       it is hidden from the keyboard and from screen readers because
       the "Open analysis" button below does the same thing and is the
       one that should be announced and tabbed to. */
    <article className="group relative flex min-w-0 flex-col rounded-lg border border-line bg-surface p-6 transition-colors hover:border-line-strong">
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
      <div className="pointer-events-none relative z-10 flex min-w-0">
        <span
          title={kicker}
          className="min-w-0 truncate whitespace-nowrap font-mono text-xs font-medium uppercase tracking-[0.06em] text-text-muted"
        >
          <span className={PRIORITY_TONE[insight.priorityBand]}>
            {insight.priorityBand !== "low" && (
              <Icon
                name={insight.priorityBand === "high" ? "alert-octagon" : "alert-triangle"}
                className="-mt-0.5 mr-1 inline h-3.5 w-3.5 align-middle"
              />
            )}
            {PRIORITY_WORD[insight.priorityBand]}
          </span>{" "}
          · {OUTCOME_LABEL[insight.outcome]}
        </span>
      </div>

      {/* Two lines held open whatever the headline needs, so the
          figures line up across a row instead of stepping. */}
      {/* Direction beside the title (docs/PORTAL-NEUTRAL-PLAN.md §3): a
          risk in red, a win in green, as a glyph with its word for screen
          readers; the card itself stays neutral. */}
      <h3 className="pointer-events-none relative z-10 mt-3 flex min-h-[56px] gap-2 text-lg font-semibold leading-7 text-text">
        <Icon
          name={insight.direction === "win" ? "trend" : "trend-down"}
          className={`mt-1.5 h-4 w-4 ${insight.direction === "win" ? "text-status-strong-text" : "text-status-critical-text"}`}
          label={insight.direction === "win" ? "Win" : "Risk"}
        />
        <span>{insight.headline}</span>
      </h3>

      {/* The measured quantity, given the weight on the card that it
          has in the finding. */}
      {impact ? (
        <p className="pointer-events-none relative z-10 mt-3">
          <span className="tnum block text-[28px] leading-9">{impact.figure}</span>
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
        <span className="font-mono text-xs">{count(insight.scope.outlets, "outlet")}</span>
        <ConfidenceBadge level={insight.confidence === "measured" ? "measured" : "estimated"} size="sm" className="pointer-events-auto" />
        {basis && <span className="font-medium text-text">{basis}</span>}
        {insight.quality === "limited" && <ConfidenceBadge level="stale" size="sm" className="pointer-events-auto">Limited sample</ConfidenceBadge>}
        {childCount > 0 && <span>{count(childCount, "outlet")} behind it</span>}
      </div>

      <div className="relative z-10 mt-auto pt-5">
        {onOpen ? (
          <Button variant="secondary" size="sm" onClick={() => onOpen(insight)}>
            Open analysis
          </Button>
        ) : (
          <a href={insight.cta.href} className={buttonClass("secondary", { size: "sm" })}>
            {insight.cta.label}
          </a>
        )}
      </div>
    </article>
  );
}
