"use client";

/* THE RESULT CELL — the column the whole page exists to fill.

   Not a word but a comparison: how many of the requested outlets have
   been revisited, what the matched cohort read before and after, and
   the change with its own significance already applied. A result
   claimed before the cycle is finished says PRELIMINARY, because a
   partial answer presented as a final one is the failure this page is
   supposed to prevent.

   The chip and one line: "49.6% → 87.5% · +37.9 pts on 39 of 41". The
   cell used to stack four lines, the last one "floor 9.8 pt", which is
   the cohort's detection floor; that now sits in the request's expanded
   detail, where its meaning can be said (docs/PORTAL-UX-PLAN.md K3). */

import { LOCALE } from "@/lib/format";
import { BandChip, type Tone } from "@/components/vemi/BandChip";
import { RESULT_LABEL, type Cohort, type RevisitResult } from "@/lib/market/followUp";

/* Outcomes in universal terms: improved green, mixed yellow, worsened
   red. "Pending" and "no material change" are not judgements, so they
   stay neutral rather than borrowing a band. */
const BAND: Record<RevisitResult, Tone> = {
  pending: "neutral",
  improved: "strong",
  "no-change": "neutral",
  worsened: "critical",
  mixed: "average",
};

export default function FollowUpResult({
  cohort,
  result,
  preliminary,
  unit = "%",
  compact,
}: {
  cohort: Cohort;
  result: RevisitResult;
  preliminary?: boolean;
  unit?: string;
  compact?: boolean;
}) {
  const revisited = cohort.matched.length;
  const requested = cohort.requested.length;

  return (
    <div className="min-w-0">
      <BandChip band={BAND[result]} label={RESULT_LABEL[result]} size="sm">
        {preliminary && <span className="font-normal opacity-80">· preliminary</span>}
      </BandChip>

      {cohort.baseline !== null && cohort.followUp !== null && !compact ? (
        <p className="mono mt-1 text-xs text-text">
          {cohort.baseline}
          {unit} → {cohort.followUp}
          {unit} ·{" "}
          <span className="whitespace-nowrap font-semibold">
            {(cohort.delta ?? 0) > 0 ? "+" : (cohort.delta ?? 0) < 0 ? "−" : ""}
            {Math.abs(cohort.delta ?? 0)} pts
          </span>{" "}
          <span className="whitespace-nowrap text-text-muted">
            on {revisited.toLocaleString(LOCALE)} of {requested.toLocaleString(LOCALE)}
          </span>
        </p>
      ) : (
        <p className="mono mt-1 text-xs text-text-muted">
          {revisited.toLocaleString(LOCALE)} of {requested.toLocaleString(LOCALE)} revisited
        </p>
      )}
    </div>
  );
}
