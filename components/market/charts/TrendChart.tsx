"use client";

/* Change over time (BRAND.md §7, v2.0, overturning PORTAL-UX-PLAN V6).

   Monotone curves (recharts "monotone": Fritsch–Carlson, never a spline
   that overshoots), so a line cannot draw a peak or a dip the data does
   not have; and with 12 points or fewer every month keeps its dot, so a
   curve is never read as data between audits. A soft fade sits under
   the main series only; its last point gets a halo. The target is a
   dashed Slate rule with a white pill label ("target 85"), which is
   told apart from the dashed core-panel line by colour and the label.
   The one point worth flagging gets a small "!" flag, never a series.

   A series can declare `dashed`, which is how the market line (every
   audited outlet) and the core-panel line (the same doors every month)
   share a chart without pretending to be the same population. */

import { useId } from "react";
import {
  Area, CartesianGrid, ComposedChart, Line, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import ChartTooltip, { type Fmt } from "./ChartTooltip";
import { AXIS, GRID, MEASURE } from "./theme";

export type Series = {
  key: string;
  name: string;
  color?: string;
  dashed?: boolean;
};

type DotArgs = { cx?: number; cy?: number; index?: number };

export default function TrendChart({
  data,
  series,
  xKey = "label",
  height = 220,
  domain,
  unit = "",
  format,
  target,
  anomaly,
  label,
}: {
  data: Record<string, string | number>[];
  series: Series[];
  xKey?: string;
  height?: number;
  domain?: [number | "auto" | "dataMin", number | "auto" | "dataMax"];
  unit?: string;
  format?: Fmt;
  target?: number;
  /* The single point to flag: the x value and the series it sits on. */
  anomaly?: { x: string; key: string };
  label?: string;
}) {
  const fadeId = useId().replace(/:/g, "");
  const main = series.find((s) => !s.dashed) ?? series[0];
  const mainColor = main.color ?? MEASURE;
  const flagged = anomaly ? data.find((d) => String(d[xKey]) === anomaly.x) : undefined;
  const flagColor = anomaly ? (series.find((s) => s.key === anomaly.key)?.color ?? MEASURE) : MEASURE;
  const everyDot = data.length <= 12;
  const lastIndex = data.length - 1;

  /* Hollow dots on every month, the last one filled with a halo. */
  const dotFor = (s: Series) => {
    const color = s.color ?? MEASURE;
    const isMain = s.key === main.key;
    function SeriesDot({ cx, cy, index }: DotArgs) {
      if (cx === undefined || cy === undefined || !Number.isFinite(cy)) return <g key={`${s.key}-${index}`} />;
      if (index === lastIndex) {
        return (
          <g key={`${s.key}-${index}`}>
            {isMain && <circle cx={cx} cy={cy} r={9} fill={color} fillOpacity={0.18} />}
            <circle cx={cx} cy={cy} r={4.6} fill={color} stroke="var(--vm-surface)" strokeWidth={2} />
          </g>
        );
      }
      if (!everyDot) return <g key={`${s.key}-${index}`} />;
      return <circle key={`${s.key}-${index}`} cx={cx} cy={cy} r={3.4} fill="var(--vm-surface)" stroke={color} strokeWidth={2} />;
    }
    return SeriesDot;
  };

  return (
    <div
      style={{ height }}
      className="min-w-0"
      role="img"
      aria-label={label ?? `Trend of ${series.map((s) => s.name).join(", ")}`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: flagged ? 30 : 14, right: 14, bottom: 0, left: -4 }}>
          <defs>
            <linearGradient id={fadeId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={mainColor} stopOpacity={0.24} />
              <stop offset="100%" stopColor={mainColor} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid {...GRID} />
          <XAxis dataKey={xKey} {...AXIS} axisLine={false} tickMargin={10} />
          <YAxis
            {...AXIS}
            width={48}
            /* A target always sits inside the plot: an axis fitted to the
               data alone can crop an 85 target off a line running at 81,
               and a chart that hides its goal reads healthier than it is. */
            domain={
              domain ??
              (target !== undefined
                ? [(lo: number) => Math.floor(Math.min(lo, target) - 1), (hi: number) => Math.ceil(Math.max(hi, target) + 1)]
                : ["auto", "auto"])
            }
            tickFormatter={(v: number) => `${Math.round(v * 10) / 10}${unit}`}
          />
          <Tooltip
            cursor={{ stroke: "var(--vm-line-strong)", strokeWidth: 1, strokeDasharray: "2 3" }}
            content={<ChartTooltip format={format ?? ((v) => `${v}${unit}`)} />}
          />
          {/* The one fade, under the main series only. */}
          <Area
            type="monotone"
            dataKey={main.key}
            name={main.name}
            fill={`url(#${fadeId})`}
            stroke="none"
            isAnimationActive={false}
            legendType="none"
            tooltipType="none"
            activeDot={false}
          />
          {target !== undefined && (
            <ReferenceLine
              y={target}
              stroke="var(--vm-text-muted)"
              strokeWidth={1.2}
              strokeDasharray="4 4"
              label={<TargetLabel text={`target ${target}${unit}`} />}
            />
          )}
          {series.map((s) => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.name}
              stroke={s.color ?? MEASURE}
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeDasharray={s.dashed ? "6 5" : undefined}
              dot={dotFor(s)}
              activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--vm-surface)", fill: s.color ?? MEASURE }}
              isAnimationActive={false}
            />
          ))}
          {flagged && anomaly && (
            <ReferenceDot
              x={anomaly.x}
              y={Number(flagged[anomaly.key])}
              r={0}
              shape={(p: { cx?: number; cy?: number }) => <Flag cx={p.cx} cy={p.cy} color={flagColor} />}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

/* "target 85" in a white pill at the left end of the rule. */
function TargetLabel({ text, viewBox }: { text: string; viewBox?: { x?: number; y?: number } }) {
  const x = (viewBox?.x ?? 0) + 8;
  const y = viewBox?.y ?? 0;
  const w = text.length * 6.4 + 18;
  return (
    <g>
      <rect x={x} y={y - 11} width={w} height={22} rx={11} fill="var(--vm-surface)" stroke="var(--vm-line)" />
      <text x={x + w / 2} y={y + 4} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="var(--vm-text)" fontFamily="var(--vm-font-sans)">
        {text}
      </text>
    </g>
  );
}

/* The flag (BRAND.md §7): a 22px rounded square with "!" at the top of
   the plot above the month that matters, in its series colour, with a
   dotted stem down to the point. */
function Flag({ cx, cy, color }: { cx?: number; cy?: number; color: string }) {
  if (cx === undefined || cy === undefined) return <g />;
  /* At the top of the plot, as on the approved trial, with a dotted
     stem down to its month. */
  const top = 2;
  return (
    <g aria-hidden>
      <line x1={cx} y1={top + 22} x2={cx} y2={cy - 6} stroke={color} strokeWidth={1.5} strokeDasharray="2 3" />
      <rect x={cx - 11} y={top} width={22} height={22} rx={7} fill={color} />
      <text x={cx} y={top + 15.5} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--vm-surface)" fontFamily="var(--vm-font-sans)">
        !
      </text>
    </g>
  );
}
