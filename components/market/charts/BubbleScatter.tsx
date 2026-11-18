"use client";

/* Three measures at once — price on x, share on y, availability as the
   bubble. This is the one place a bubble chart earns its keep: it
   answers "is anyone buying share with price?" in a single look, and
   three separate bar charts would not.

   Every bubble is labelled on the plot, so identity never rests on
   colour alone.

   The axes run on round numbers (720, 740 … IQD; 0, 10 … %) and each
   label goes on the side of its bubble away from the nearest neighbour,
   so two brands that sit close together (Pepsi and Coca-Cola, 7UP and
   Mirinda) never print on top of each other (docs/PORTAL-UX-PLAN.md V5).
   The ticks used to be the padded data range (739, 769, 799 …) and every
   label sat above its bubble. */

import { LOCALE } from "@/lib/format";
import {
  CartesianGrid, Cell, ResponsiveContainer, Scatter, ScatterChart,
  Tooltip, XAxis, YAxis, ZAxis, LabelList,
} from "recharts";
import ChartTooltip from "./ChartTooltip";
import { AXIS, GRID, brandColor, brandOutline } from "./theme";

export type Bubble = {
  id: string;
  name: string;
  x: number;
  y: number;
  z: number;
  isClient?: boolean;
};

export default function BubbleScatter({
  points,
  xLabel,
  yLabel,
  xUnit = "",
  yUnit = "%",
  height = 320,
}: {
  points: Bubble[];
  xLabel: string;
  yLabel: string;
  xUnit?: string;
  yUnit?: string;
  height?: number;
}) {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const xAxis = niceAxis(xs, 0.15);
  const yAxis = niceAxis(ys, 0.12, true);

  const side = placeLabels(points, xAxis.domain, yAxis.domain);

  return (
    <div style={{ height }} className="min-w-0" role="img" aria-label={`${yLabel} against ${xLabel}, bubble size is availability`}>
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 16, right: 24, bottom: 22, left: -6 }}>
          <CartesianGrid {...GRID} vertical />
          <XAxis
            type="number" dataKey="x" name={xLabel} domain={xAxis.domain} ticks={xAxis.ticks}
            {...AXIS}
            tickFormatter={(v: number) => `${Math.round(v).toLocaleString(LOCALE)}${xUnit}`}
            label={{
              value: xLabel, position: "insideBottom", offset: -12,
              fill: "var(--vm-text-muted)", fontSize: 12, fontFamily: "var(--vm-font-mono)",
            }}
          />
          <YAxis
            type="number" dataKey="y" name={yLabel} domain={yAxis.domain} ticks={yAxis.ticks}
            width={46}
            {...AXIS}
            tickFormatter={(v: number) => `${Math.round(v)}${yUnit}`}
          />
          <ZAxis type="number" dataKey="z" range={[220, 1500]} name="Availability" />
          <Tooltip
            cursor={{ strokeDasharray: "3 3", stroke: "var(--vm-line-strong)" }}
            content={
              <ChartTooltip
                format={(value, name) =>
                  name === xLabel
                    ? `${Math.round(value).toLocaleString(LOCALE)}${xUnit}`
                    : `${value}%`
                }
              />
            }
          />
          <Scatter data={points} isAnimationActive={false}>
            {points.map((point) => (
              <Cell
                key={point.id}
                fill={brandColor(point.id)}
                fillOpacity={point.isClient ? 1 : 0.85}
                stroke={brandOutline(point.id) ?? "var(--vm-surface)"}
                strokeWidth={2}
              />
            ))}
            <LabelList
              dataKey="name"
              content={(props) => {
                const { x, y, width, height, value, index } = props as {
                  x?: number | string; y?: number | string; width?: number | string; height?: number | string;
                  value?: string | number; index?: number;
                };
                const w = Number(width ?? 0);
                const cx = Number(x ?? 0) + w / 2;
                const cy = Number(y ?? 0) + Number(height ?? 0) / 2;
                const r = w / 2;
                const at = side[index ?? 0] ?? "right";
                const pos =
                  at === "left" ? { x: cx - r - 6, y: cy + 4, anchor: "end" as const }
                  : at === "right" ? { x: cx + r + 6, y: cy + 4, anchor: "start" as const }
                  : at === "above" ? { x: cx, y: cy - r - 6, anchor: "middle" as const }
                  : { x: cx, y: cy + r + 15, anchor: "middle" as const };
                return (
                  /* `xml:space` preserved, or SVG collapses the space in
                     "Mountain Dew" and the chart reads "MountainDew". */
                  <text
                    x={pos.x}
                    y={pos.y}
                    textAnchor={pos.anchor}
                    xmlSpace="preserve"
                    style={{ fill: "var(--vm-text)", fontSize: 12, fontWeight: points[index ?? 0]?.isClient ? 700 : 600 }}
                  >
                    {String(value ?? "")}
                  </text>
                );
              }}
            />
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}

/* A round-number axis: a step of 1, 2 or 5 × 10ⁿ giving about four or five
   ticks, a domain that starts and ends on a step, and room past the
   outermost values so a bubble is never cut by the frame. */
function niceAxis(values: number[], room: number, fromZero = false): { domain: [number, number]; ticks: number[] } {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || Math.abs(max) || 1;
  const lo0 = fromZero ? 0 : min - span * room;
  const hi0 = max + span * room;
  const raw = (hi0 - lo0) / 5;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  const lo = Math.max(fromZero ? 0 : -Infinity, Math.floor(lo0 / step) * step);
  const hi = Math.ceil(hi0 / step) * step;
  const ticks: number[] = [];
  for (let t = lo; t <= hi + step / 2; t += step) ticks.push(Math.round(t * 1000) / 1000);
  return { domain: [lo, hi], ticks };
}

type Side = "right" | "left" | "above" | "below";

/* Which side of its bubble each label takes. Each side is scored for the
   bubbles and labels it would cover and for leaving the plot or sitting on
   the axis; the cheapest wins, preferring right, left, above, below in
   that order. Measured on the plot's usual proportions (about 620 × 290 px
   inside the card), so "covers" means covers on screen. */
function placeLabels(points: Bubble[], xd: [number, number], yd: [number, number]): Side[] {
  const W = 620, H = 290, R = 22, GAP = 6;
  const nx = (v: number) => (v - xd[0]) / (xd[1] - xd[0] || 1);
  const ny = (v: number) => (v - yd[0]) / (yd[1] - yd[0] || 1);
  const rx = R / W, ry = R / H, gx = GAP / W, gy = GAP / H, lh = 14 / H;
  type Box = [number, number, number, number];
  const boxFor = (p: Bubble, s: Side): Box => {
    const x = nx(p.x), y = ny(p.y), lw = (p.name.length * 7) / W;
    if (s === "right") return [x + rx + gx, y - lh / 2, x + rx + gx + lw, y + lh / 2];
    if (s === "left") return [x - rx - gx - lw, y - lh / 2, x - rx - gx, y + lh / 2];
    if (s === "above") return [x - lw / 2, y + ry + gy, x + lw / 2, y + ry + gy + lh];
    return [x - lw / 2, y - ry - gy - lh, x + lw / 2, y - ry - gy];
  };
  const overlaps = (a: Box, b: Box) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  const coversBubble = (b: Box, q: Bubble) => {
    const cx = nx(q.x), cy = ny(q.y);
    const px = Math.max(b[0], Math.min(cx, b[2])), py = Math.max(b[1], Math.min(cy, b[3]));
    return ((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2 < 1;
  };
  const order = points.map((_, i) => i).sort((a, b) => points[b].y - points[a].y);
  const placed: Box[] = [];
  const result: Side[] = points.map(() => "right");
  for (const i of order) {
    const p = points[i];
    let best: { s: Side; cost: number; box: Box } | null = null;
    (["right", "left", "above", "below"] as Side[]).forEach((s, rank) => {
      const box = boxFor(p, s);
      let cost = rank * 0.1;
      points.forEach((q, j) => { if (j !== i && coversBubble(box, q)) cost += 10; });
      placed.forEach((b) => { if (overlaps(box, b)) cost += 10; });
      if (box[0] < 0 || box[2] > 1 || box[3] > 1) cost += 5;
      if (box[1] < 0.03) cost += 5; /* the axis and its tick labels */
      if (!best || cost < best.cost) best = { s, cost, box };
    });
    const chosen = best as unknown as { s: Side; box: Box };
    result[i] = chosen.s;
    placed.push(chosen.box);
  }
  return result;
}

