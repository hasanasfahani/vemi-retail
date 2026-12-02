"use client";

/* SECTION A · monthly audit coverage.

   The one number the contract is judged on, so it opens the portal.
   The ring shows how much of the month's 1,000 outlets have been
   reached; the milestones on the track are the quarter marks, and the
   rate line underneath is what says whether the rest will land.

   "On track" is arithmetic, not a mood: outlets remaining ÷ days
   remaining against the rate achieved so far. */

import { LOCALE } from "@/lib/format";
import { BandChip } from "@/components/vemi/BandChip";
import { Ring } from "@/components/vemi/Ring";
import { BAND_GAUGE } from "./ui/health";

export default function CoverageRing({
  audited,
  contracted,
  pct,
  remaining,
  daysRemaining,
  perDaySoFar,
  perDayRequired,
  onTrack,
}: {
  audited: number;
  contracted: number;
  pct: number;
  remaining: number;
  daysRemaining: number;
  perDaySoFar: number;
  perDayRequired: number;
  onTrack: boolean;
  size?: number;
}) {

  return (
    <div className="flex flex-wrap items-center gap-6">
      {/* v2.0: coverage is one share of a whole, so it is a ring
          (BRAND.md §7), in the colour of whether the month will land. */}
      <Ring
        value={pct}
        size={112}
        stroke={13}
        color={BAND_GAUGE[onTrack ? "strong" : "attention"]}
        label={`${pct}% of contracted outlets audited`}
      >
        <span className="text-[26px] font-bold tabular-nums tracking-[-0.03em] text-text">
          {pct}
          <span className="text-[15px] font-semibold text-text-muted">%</span>
        </span>
      </Ring>

      <div className="min-w-[220px] flex-1">
        <p className="font-sans text-lg font-semibold tracking-tight text-text">
          {audited.toLocaleString(LOCALE)} of {contracted.toLocaleString(LOCALE)} outlets audited
        </p>
        <p className="mt-2">
          <BandChip band={onTrack ? "strong" : "attention"} label={`${pct}% coverage · ${onTrack ? "on track" : "behind plan"}`} />
        </p>

        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
          {[
            { k: "Remaining", v: remaining.toLocaleString(LOCALE), s: "outlets" },
            { k: "Days left", v: daysRemaining, s: "in the cycle" },
            { k: "Rate so far", v: perDaySoFar, s: "outlets / day" },
            { k: "Rate needed", v: perDayRequired, s: "outlets / day" },
          ].map((row) => (
            <div key={row.k}>
              <dt className="text-[13px] font-medium text-text-muted">
                {row.k}
              </dt>
              <dd className="mt-0.5 text-[15px] font-semibold tabular-nums text-text">{row.v}</dd>
              <dd className="text-xs text-text-muted">{row.s}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
