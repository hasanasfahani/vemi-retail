/* A dot plot — a row per category, the value as a dot on a shared
   scale, the target as a tick behind it.

   WHY THIS RATHER THAN A BAR PER ROW. A bar carries its magnitude in
   its length, which means every row needs enough height for the bar to
   read as a bar, and a list of twenty SKUs becomes a page of scrolling.
   A dot carries its magnitude in its POSITION, so the row can be half
   the height and the comparison between rows gets easier rather than
   harder: the eye follows one vertical line of dots instead of judging
   twenty lengths against each other.

   It also takes a second value for free. Where a row has an observed
   figure and a reference — a shelf price against its list price — the
   two dots are joined and the CONNECTOR is the finding: its length is
   the gap, and a column of long connectors is a pattern nobody has to
   compute.

   The scale is shared and stated. Rows are never individually
   normalised, because a dot plot whose rows use different scales is
   just a list of unrelated numbers wearing a chart's clothes. */

import { LOCALE } from "@/lib/format";
import type { ReactNode } from "react";
import { MEASURE, MEASURE_PRIOR } from "./theme";

/* A scale for rates that sit close together: from a round number a little
   below the lowest value (or the target) to 100. A dot carries its value
   in its position, not its length, so the scale need not start at zero,
   and a 0–100 scale drew 86% and 88% on the same spot
   (docs/PORTAL-UX-PLAN.md V1, PD6). Bars keep a zero baseline. */
export function rateScale(values: number[], target?: number): { min: number; max: number } {
  const low = Math.min(...values, target ?? Infinity);
  if (!Number.isFinite(low)) return { min: 0, max: 100 };
  return { min: Math.max(0, Math.floor((low - 2) / 5) * 5), max: 100 };
}

export type DotRow = {
  id: string;
  label: string;
  value: number;
  /* The reference this row is measured against, where there is one —
     a list price, last month's figure. Drawn as a hollow dot with the
     distance between the two joined. */
  reference?: number;
  color?: string;
  meta?: ReactNode;
  trailing?: ReactNode;
  watch?: ReactNode;
};

export default function DotPlot({
  rows,
  min,
  max,
  par,
  unit = "",
  format,
  referenceLabel,
  valueLabel,
  height = 26,
}: {
  rows: DotRow[];
  /* Both ends are given rather than inferred, so two charts of the
     same measure can be read against each other. */
  min?: number;
  max?: number;
  /* The target, drawn once as a line down the whole plot rather than a
     tick per row — one line the eye can follow beats twenty ticks it
     has to find. */
  par?: number;
  unit?: string;
  format?: (value: number) => string;
  referenceLabel?: string;
  /* Names the filled dot in the legend line, when a row has a reference
     too ("Brand A" against "Rest of category"). */
  valueLabel?: string;
  height?: number;
}) {
  const values = rows.flatMap((r) => [r.value, ...(r.reference === undefined ? [] : [r.reference])]);
  const lo = min ?? Math.min(...values, par ?? Infinity);
  const hi = max ?? Math.max(...values, par ?? -Infinity);
  const span = hi - lo || 1;
  const at = (v: number) => Math.max(0, Math.min(100, ((v - lo) / span) * 100));
  const show = format ?? ((v: number) => `${v.toLocaleString(LOCALE)}${unit}`);

  return (
    <div className="flex flex-col">
      {/* The target is drawn INSIDE each row's track rather than as one
          absolute line over the whole plot. A single line has to be
          positioned by arithmetic over the label column, the flex gaps
          and the value column, and any change to those silently moves
          the line off the scale it claims to mark. A tick per track is
          aligned by construction, and since the rows are adjacent the
          ticks read as the line anyway. */}
      <div>
        <ul className="flex flex-col">
          {rows.map((row) => {
            const color = row.color ?? MEASURE;
            const a = at(row.value);
            const b = row.reference === undefined ? null : at(row.reference);
            return (
              <li
                key={row.id}
                className="flex items-center gap-2 border-b border-line py-1 last:border-0"
                style={{ minHeight: height }}
              >
                {row.watch && <span className="shrink-0">{row.watch}</span>}
                <span className="w-[34%] shrink-0 break-words text-xs leading-4 text-text">
                  {row.label}
                  {row.meta && <span className="block text-xs text-text-muted">{row.meta}</span>}
                </span>

                <span className="relative h-2 min-w-0 flex-1" role="img" aria-label={`${row.label}: ${show(row.value)}`}>
                  {/* The track, so a row with a dot near the left edge
                      still reads as a position on a scale rather than
                      as a stray mark. */}
                  <span
                    className="absolute left-0 right-0 top-1/2 h-px -translate-y-1/2"
                    style={{ background: "var(--vm-line-strong)" }}
                    aria-hidden
                  />
                  {par !== undefined && (
                    <span
                      className="absolute bottom-[-4px] top-[-4px] w-[2px] -translate-x-1/2 rounded-[1px] bg-text"
                      style={{ left: `${at(par)}%` }}
                      aria-hidden
                    />
                  )}
                  {b !== null && (
                    <span
                      className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full"
                      style={{
                        left: `${Math.min(a, b)}%`,
                        width: `${Math.abs(a - b)}%`,
                        background: color,
                        opacity: 0.35,
                      }}
                      aria-hidden
                    />
                  )}
                  {b !== null && (
                    <span
                      className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-surface"
                      style={{ left: `${b}%`, borderColor: MEASURE_PRIOR }}
                      aria-hidden
                    />
                  )}
                  <span
                    className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white"
                    style={{ left: `${a}%`, background: color }}
                    aria-hidden
                  />
                </span>

                <span className="mono w-[4.5rem] shrink-0 text-right text-xs font-semibold text-text">
                  {show(row.value)}
                </span>
                {row.trailing}
              </li>
            );
          })}
        </ul>
      </div>

      <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
        <span>
          Scale {show(lo)} to {show(hi)}
        </span>
        {par !== undefined && <span>Line marks the {show(par)} target</span>}
        {valueLabel && (
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full" style={{ background: MEASURE }} aria-hidden />
            {valueLabel}
          </span>
        )}
        {referenceLabel && (
          <span className="inline-flex items-center gap-1">
            <span
              className="inline-block h-2 w-2 rounded-full border-2 bg-surface"
              style={{ borderColor: MEASURE_PRIOR }}
              aria-hidden
            />
            {referenceLabel}
          </span>
        )}
      </p>
    </div>
  );
}
