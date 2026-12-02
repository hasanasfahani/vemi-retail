import { useId } from "react";
import { monotonePath, toPoints } from "@/lib/chart/monotone";

/* The website's v2.0 charts (docs/BRAND-V2-PLAN.md Phase 3): monotone
   lines that keep a dot on every point up to 12, a fade under the main
   series only, an end dot with a halo. Drawn at a fixed size inside the
   product showcase, which scales as a whole. */

type Series = {
  values: readonly number[];
  color: string;
  /** The main series: fade underneath and the end-dot halo. */
  main?: boolean;
  width?: number;
};

export function AreaTrend({
  width,
  height,
  min,
  max,
  ticks,
  format = (v) => String(v),
  labels,
  series,
}: {
  width: number;
  height: number;
  min: number;
  max: number;
  ticks: readonly number[];
  format?: (v: number) => string;
  labels: readonly string[];
  series: readonly Series[];
}) {
  const id = useId().replace(/:/g, "");
  const pad = { l: 40, r: 12, t: 10, b: 26 };
  const box = { x: pad.l, y: pad.t, w: width - pad.l - pad.r, h: height - pad.t - pad.b };
  const y = (v: number) => box.y + box.h - ((v - min) / (max - min)) * box.h;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden className="block overflow-visible">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={box.x} x2={box.x + box.w} y1={y(t)} y2={y(t)} stroke="var(--vm-chart-grid)" />
          <text x={box.x - 10} y={y(t) + 4} textAnchor="end" className="fill-text-muted text-[11.5px] font-medium">
            {format(t)}
          </text>
        </g>
      ))}
      {labels.map((l, i) => (
        <text
          key={l}
          x={box.x + (labels.length > 1 ? (i * box.w) / (labels.length - 1) : 0)}
          y={height - 6}
          textAnchor="middle"
          className="fill-text-muted text-[11.5px] font-medium"
        >
          {l}
        </text>
      ))}
      {series.map((s, k) => {
        const pts = toPoints(s.values, box, { min, max });
        const line = monotonePath(pts);
        const last = pts[pts.length - 1];
        const showDots = pts.length <= 12;
        return (
          <g key={k}>
            {s.main ? (
              <>
                <defs>
                  <linearGradient id={`${id}-fade-${k}`} x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor={s.color} stopOpacity="0.2" />
                    <stop offset="1" stopColor={s.color} stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d={`${line}L${last[0]},${box.y + box.h}L${pts[0][0]},${box.y + box.h}Z`}
                  fill={`url(#${id}-fade-${k})`}
                />
              </>
            ) : null}
            <path d={line} fill="none" stroke={s.color} strokeWidth={s.width ?? (s.main ? 3 : 2)} strokeLinecap="round" />
            {showDots
              ? pts.map(([px, py], i) =>
                  s.main && i === pts.length - 1 ? null : (
                    <circle key={i} cx={px} cy={py} r={3.2} fill="var(--vm-surface)" stroke={s.color} strokeWidth={2} />
                  )
                )
              : null}
            {s.main ? (
              <>
                <circle cx={last[0]} cy={last[1]} r={9} fill={s.color} opacity={0.16} />
                <circle cx={last[0]} cy={last[1]} r={4.5} fill={s.color} stroke="var(--vm-surface)" strokeWidth={2} />
              </>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

export function Spark({
  values,
  width = 70,
  height = 30,
  color = "var(--vm-chart-1)",
}: {
  values: readonly number[];
  width?: number;
  height?: number;
  color?: string;
}) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = toPoints(values, { x: 3, y: 4, w: width - 8, h: height - 8 }, { min: min - span * 0.08, max: max + span * 0.08 });
  const last = pts[pts.length - 1];
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden className="block overflow-visible">
      <path d={monotonePath(pts)} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <circle cx={last[0]} cy={last[1]} r={3} fill={color} stroke="var(--vm-surface)" strokeWidth={1.5} />
    </svg>
  );
}
