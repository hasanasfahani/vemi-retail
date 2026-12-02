"use client";

/* Six points of trailing context beside a KPI (BRAND.md §7, v2.0): a
   monotone curve in the series colour over a soft fade, the last point
   filled with a halo, because the figure the tile states is the
   endpoint of this line. Hand-drawn SVG: a chart library for a few
   pixels of line would cost more than it carries. */

import { useId } from "react";
import { monotonePath, type Pt } from "@/lib/chart/monotone";

export default function Sparkline({
  points,
  width = 76,
  height = 26,
  color = "var(--vm-chart-1)",
}: {
  points: number[];
  width?: number;
  height?: number;
  color?: string;
}) {
  const id = useId().replace(/:/g, "");
  if (points.length < 2) return null;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const pad = 4;
  const x = (i: number) => (i / (points.length - 1)) * (width - pad * 2) + pad;
  const y = (v: number) => height - pad - ((v - min) / span) * (height - pad * 2);
  const pts: Pt[] = points.map((v, i) => [x(i), y(v)]);
  const d = monotonePath(pts);
  const [lx, ly] = pts[pts.length - 1];
  const area = `${d} L${lx} ${height} L${pts[0][0]} ${height} Z`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden className="overflow-visible">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.22} />
          <stop offset="100%" stopColor={color} stopOpacity={0.02} />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} />
      <path d={d} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={lx} cy={ly} r={6} fill={color} fillOpacity={0.18} />
      <circle cx={lx} cy={ly} r={3} fill={color} stroke="var(--vm-surface)" strokeWidth={1.5} />
    </svg>
  );
}
