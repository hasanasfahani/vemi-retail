"use client";

/* Audit coverage (v2.0, the approved dashboard mockup): one white card
   with the share audited as a ring, the count and what is left beside
   it, the cycle as four quarter segments, and the daily rates at the
   end.

   The figure still matters, since it is what the contract is judged on,
   but it is not what a commercial director opens the portal to find
   out, so it stays one compact card under the page title.

   "On track" stays arithmetic: outlets remaining ÷ days remaining,
   against the rate achieved so far. */

import { BAND_GAUGE } from "./ui/health";
import { BandChip } from "@/components/vemi/BandChip";
import { Ring } from "@/components/vemi/Ring";
import { count, fmt } from "@/lib/format";
import type { ReactNode } from "react";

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
  /* The "how is coverage measured" control, at the end of the card. */
  info?: ReactNode;
}) {
  /* Progress carries the verdict with the chip: green on track, orange
     behind plan. */
  const color = onTrack ? BAND_GAUGE.strong : BAND_GAUGE.attention;
  const clamped = Math.max(0, Math.min(100, pct));

  return (
    <section className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-[24px] bg-surface px-6 py-5">
      <Ring value={clamped} size={86} stroke={10} color={color} label={`${pct}% of the contracted outlets audited`}>
        <span className="text-[19px] font-bold tabular-nums tracking-[-0.02em] text-text">{Math.round(pct)}%</span>
      </Ring>

      <div className="min-w-[240px] flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <p className="text-[17px] font-bold tracking-[-0.015em] text-text">
            {fmt(audited)} of {fmt(contracted)} outlets audited
          </p>
          <span className="text-sm text-text-muted">
            {fmt(remaining)} remaining · {count(daysRemaining, "day")} left
          </span>
          <BandChip band={onTrack ? "strong" : "attention"} label={onTrack ? "On track" : "Behind plan"} size="sm" />
        </div>

        {/* The cycle in quarters, kept from the ring: they are what turn
            a bar into a plan rather than a decoration. */}
        <div className="mt-3.5 grid grid-cols-4 gap-1.5" role="img" aria-label={`${pct}% of the contracted outlets audited`}>
          {[0, 1, 2, 3].map((q) => {
            const part = Math.max(0, Math.min(1, (clamped - q * 25) / 25));
            return (
              <span key={q} className="h-2.5 overflow-hidden rounded-full bg-track">
                <span className="block h-full rounded-full" style={{ width: `${part * 100}%`, background: color }} />
              </span>
            );
          })}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <p className="text-right text-[13px] leading-5 text-text-muted">
          <b className="font-bold tabular-nums text-text">{perDaySoFar}</b>/day so far
          <br />
          <b className="font-bold tabular-nums text-text">{perDayRequired}</b>/day needed
        </p>
        {info}
      </div>
    </section>
  );
}
