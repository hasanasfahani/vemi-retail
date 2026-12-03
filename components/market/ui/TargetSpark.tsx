"use client";

import { useEffect, useId, useRef, useState } from "react";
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

/* `fluid` fills its container's width (the trial's KPI tile, where the
   line runs from the figure to the card's edge); it is measured, not
   stretched, so dots stay round and the stroke stays even. */
export default function TargetSpark(props: {
  points: number[];
  target: number;
  width?: number;
  height?: number;
  goodUp?: boolean;
  fluid?: boolean;
  /* The line's colour: data blue, or Critical red on a tile that is
     Critical, as on the approved trial. */
  color?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState<number | null>(null);
  useEffect(() => {
    if (!props.fluid) return;
    const el = ref.current;
    if (!el) return;
    const fit = () => setMeasured(Math.round(el.clientWidth));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [props.fluid]);
  if (!props.fluid) return <Spark {...props} />;
  return (
    <div ref={ref} className="min-w-0 flex-1" style={{ height: props.height ?? 44 }}>
      {measured ? <Spark {...props} width={measured} /> : null}
    </div>
  );
}

function Spark({
  points,
  target,
  width = 132,
  height = 44,
  goodUp = true,
  color = "var(--vm-chart-1)",
}: {
  points: number[];
  target: number;
  width?: number;
  height?: number;
  goodUp?: boolean;
  color?: string;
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
