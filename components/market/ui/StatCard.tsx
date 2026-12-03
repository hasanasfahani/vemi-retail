/* The KPI tile. Figure, what it is, where it stands against target,
   and how it moved — in that reading order.

   A target turns a number into a judgement, so when one is given the
   tile bands itself and says the gap. Without a target it stays
   neutral: a count of outlets has no "good". */

import { LOCALE } from "@/lib/format";
import { ConfidenceBadge, type Confidence } from "@/components/vemi/ConfidenceBadge";
import type { ReactNode } from "react";
import Delta from "./Delta";
import Sparkline from "./Sparkline";
import TargetSpark from "./TargetSpark";
import Badge from "./Badge";
import StatusChip from "./StatusChip";
import InfoTip from "./InfoTip";
import { rateBand, type Band } from "./health";
import type { BandDetail } from "@/lib/market/bandDetail";

export default function StatCard({
  label,
  value,
  unit,
  target,
  band,
  delta,
  deltaUnit = "pt",
  deltaFloor = 0,
  deltaLabel,
  goodUp = true,
  trend,
  trendColor,
  large,
  footnote,
  children,
  action,
  detail,
  explain,
  watch,
  confidence,
}: {
  label: string;
  value: number | string;
  unit?: string;
  /* Numeric targets band the tile; pass `band` directly to override. */
  target?: number;
  band?: Band;
  delta?: number;
  deltaUnit?: string;
  deltaFloor?: number;
  deltaLabel?: string;
  goodUp?: boolean;
  trend?: number[];
  /* The trend line's colour (data blue unless given). */
  trendColor?: string;
  /* The large figure, for a page's lead row (the trial's Trends tiles). */
  large?: boolean;
  footnote?: ReactNode;
  /* Anything drawn under the figure (a share bar). */
  children?: ReactNode;
  action?: ReactNode;
  /* What sits behind the status chip: the cut-offs it was judged by,
     where this figure falls, and what would move it. Given, the plain
     badge becomes an interrogable chip. */
  detail?: BandDetail | null;
  /* How the figure is derived. A rate whose denominator is unstated is
     a number the reader has to take on trust. */
  explain?: ReactNode;
  /* The Watch control, given where the figure is one the watchlist can
     find again next cycle. */
  watch?: ReactNode;
  /* How the figure was obtained (brand ConfidenceBadge). */
  confidence?: Confidence;
}) {
  const numeric = typeof value === "number" ? value : null;
  /* Only the exception is badged. "Measured" is how nearly every figure
     here is obtained, and in the label row it pushed four Competition
     labels into one word per line (docs/PORTAL-UX-PLAN.md T4, PD3); an
     estimated or stale figure still says so, below the value. */
  const flagged = confidence && confidence !== "measured" ? confidence : undefined;
  const resolved =
    band ?? (target !== undefined && numeric !== null ? rateBand(numeric, target) : undefined);

  /* The compact brand KPI (components/vemi KpiCard): mono label, 36px
     tabular figure, band chip, delta with its window, basis line. */
  return (
    <div className={`vm-kpi vm-stat ${large ? "" : "vm-kpi--compact"}`}>
      {/* THE LABEL OWNS ITS OWN ROW. Sharing it with the status chip and
          the info / watch controls clipped labels at 1280px twice; the
          controls sit at the row's end and the chip moves below. */}
      <div className="vm-kpi__top">
        <span className="min-w-0 flex-1 text-[15px] font-semibold text-text">{label}</span>
        <span className="flex shrink-0 items-center gap-1">
          {explain && <InfoTip label={`How ${label} is measured`}>{explain}</InfoTip>}
          {watch}
        </span>
      </div>

      <div className="flex items-end justify-between gap-3">
        <span className="vm-kpi__value">
          {typeof value === "number" ? value.toLocaleString(LOCALE) : value}
          {unit && <span className="vm-kpi__unit">{unit}</span>}
        </span>
        {/* With a target the line runs to the card's edge with the
            target dashed across it, as on the approved trial. */}
        {trend && trend.length > 1 && target !== undefined ? (
          <TargetSpark points={trend} target={target} fluid height={large ? 56 : 44} goodUp={goodUp} color={trendColor} />
        ) : trend && trend.length > 1 ? (
          <Sparkline points={trend} color={trendColor} />
        ) : null}
      </div>

      {(resolved || flagged || delta !== undefined || target !== undefined || action) && (
        <div className="vm-kpi__meta">
          {flagged && <ConfidenceBadge level={flagged} size="sm" />}
          {resolved &&
            (detail ? (
              <StatusChip band={resolved} size="sm" detail={detail} title={label} />
            ) : (
              <Badge band={resolved} size="sm" />
            ))}
          {delta !== undefined && (
            <Delta value={delta} unit={deltaUnit} floor={deltaFloor} better={goodUp ? "up" : "down"} label={deltaLabel} />
          )}
          {target !== undefined && (
            <span className="text-xs text-text-muted">target {target}{unit}</span>
          )}
          {action}
        </div>
      )}

      {children}
      {footnote && <p className="vm-kpi__foot font-sans">{footnote}</p>}
    </div>
  );
}
