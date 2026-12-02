"use client";

import { useId } from "react";
import { monotonePath, type Pt } from "@/lib/chart/monotone";

/* A trailing series with its TARGET drawn on it.

   The plain sparkline showed a shape and left the reader to guess
   whether the shape was good. Here the target is a faint line across
   the plot and the last point is marked, so the chart answers "are we
   there yet?" rather than only "which way is it going?". It used to
   tint the area to the target too; beside the tile's figure that
   competed with the figure itself (docs/PORTAL-UX-PLAN.md C1).

   The y-scale always includes the target. A series drawn between 66
   and 68 with an 85 target off the top of the plot would look like a
   healthy climb.

   v2.0 (BRAND.md §7): a monotone curve over a soft fade, a dashed Slate
   target, and the last point filled with a halo. */

export default function TargetSpark({
  points,
  target,
  width = 132,
  height = 44,
  goodUp = true,
}: {
  points: number[];
  target: number;
  width?: number;
  height?: number;
  goodUp?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  if (points.length < 2) return null;

  const pad = 4;
  const values = [...points, target];
  const min = Math.min(...values);
  const max = Math.max(...values);
  /* A little headroom, so the target line never sits on the frame. */
  const span = (max - min) || 1;
  const lo = min - span * 0.12;
  const hi = max + span * 0.12;

  const x = (i: number) => (i / (points.length - 1)) * (width - pad * 2) + pad;
  const y = (v: number) => height - pad - ((v - lo) / (hi - lo)) * (height - pad * 2);

  const pts: Pt[] = points.map((v, i) => [x(i), y(v)]);
  const line = monotonePath(pts);
  const area = `${line} L${pts[pts.length - 1][0]} ${height} L${pts[0][0]} ${height} Z`;
  const last = points[points.length - 1];
  /* Whether the target is met is said in words on the card; the line
     stays Violet either way (no green for "good"). */
  const met = goodUp ? last >= target : last <= target;
  const color = "var(--vm-chart-1)";


  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible"
      role="img"
      aria-label={`Six cycles, latest ${last}, target ${target}${met ? ", target met" : ""}`}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.22} />
          <stop offset="100%" stopColor={color} stopOpacity={0.02} />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} />
      {/* the target */}
      <line
        x1={pad} y1={y(target)} x2={width - pad} y2={y(target)}
        stroke="var(--vm-text-muted)" strokeOpacity={0.7} strokeWidth={1.2} strokeDasharray="4 4"
      />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={x(points.length - 1)} cy={y(last)} r={7} fill={color} fillOpacity={0.18} />
      <circle
        cx={x(points.length - 1)}
        cy={y(last)}
        r={3.6}
        fill={color}
        stroke="var(--vm-surface)"
        strokeWidth={1.75}
      />
    </svg>
  );
}
