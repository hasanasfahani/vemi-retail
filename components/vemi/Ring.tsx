/* A single share or score as a ring (brand v2.0, Phase 3): rings are for
   one part of a whole (coverage, aided awareness, a yes/no answer, a
   score out of 100). Shares of several parts stay bars ("avoid pies"
   still holds). Starts at 12 o'clock, round cap, Track behind. */
export function Ring({
  value,
  size = 74,
  stroke = 9,
  color = "var(--vm-chart-1)",
  label,
  children,
}: {
  /** 0–100 */
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  /** Accessible name, e.g. "Execution score 82 of 100". */
  label: string;
  /** Centre content (the figure). */
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--vm-track)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${(pct / 100) * c} ${c}`}
        />
      </svg>
      {children ? <div className="absolute inset-0 grid place-items-center">{children}</div> : null}
    </div>
  );
}
