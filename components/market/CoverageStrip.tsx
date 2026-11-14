"use client";

/* Audit coverage, demoted.

   The figure still matters — it is what the contract is judged on —
   but it is not what a commercial director opens the portal to find
   out. So it keeps every number the ring carried and gives up the
   space: one strip, one bar, the quarter marks still on the track.

   "On track" stays arithmetic: outlets remaining ÷ days remaining,
   against the rate achieved so far. */

import { BAND_GAUGE } from "./ui/health";
import { BandChip } from "@/components/vemi/BandChip";
import { count, fmt } from "@/lib/format";
import type { CSSProperties, ReactNode } from "react";

export default function CoverageStrip({
  audited,
  contracted,
  pct,
  remaining,
  daysRemaining,
  perDaySoFar,
  perDayRequired,
  onTrack,
  info,
}: {
  audited: number;
  contracted: number;
  pct: number;
  remaining: number;
  daysRemaining: number;
  perDaySoFar: number;
  perDayRequired: number;
  onTrack: boolean;
  /* The "how is coverage measured" control, at the end of the header
     row. It used to be placed absolutely over the strip, which needed
     56px of right padding and stopped the bar short of the edge. */
  info?: ReactNode;
}) {
  /* Progress carries the verdict with the chip: Violet on the Vemi
     surface, green on track or orange behind plan in the client portal. */
  const color = onTrack ? BAND_GAUGE.strong : BAND_GAUGE.attention;

  return (
    <section className="rounded-lg border border-line bg-surface px-6 py-5">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1 font-mono text-sm text-text-muted">
          <span className="vm-label mr-1">Audit coverage</span>
          <span className="font-medium text-text">
            {fmt(audited)} / {fmt(contracted)} audited
          </span>
          <span aria-hidden>·</span>
          <span className="font-medium text-text">{pct}%</span>
          <span aria-hidden>·</span>
          <span>{fmt(remaining)} remaining</span>
          <span aria-hidden>·</span>
          <span>{count(daysRemaining, "day")} left</span>
        </p>

        <BandChip band={onTrack ? "strong" : "attention"} label={onTrack ? "On track" : "Behind plan"} size="sm" />

        <span className="ml-auto flex shrink-0 items-center gap-3">
          <span className="font-mono text-xs text-text-muted">
            {perDaySoFar}/day so far · {perDayRequired}/day needed
          </span>
          {info}
        </span>
      </div>

      <div
        className="vm-gauge mt-4 overflow-hidden"
        role="img"
        aria-label={`${pct}% of the contracted outlets audited`}
      >
        <div
          className="vm-gauge__fill"
          style={{ "--pct": `${Math.max(0, Math.min(100, pct))}%`, background: color } as CSSProperties}
        />
        {/* Quarter marks, kept from the ring — they are what turn a bar
            into a plan rather than a decoration. */}
        {[25, 50, 75].map((mark) => (
          <span
            key={mark}
            className="absolute top-0 h-full w-[2px] bg-surface"
            style={{ left: `${mark}%` }}
            aria-hidden
          />
        ))}
      </div>
    </section>
  );
}
