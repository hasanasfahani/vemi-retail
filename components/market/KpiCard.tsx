"use client";

/* A market KPI, with its target promoted from a footnote to the point
   of the card.

   The old tile stated a value, a band and a small "target 95%" in grey
   — which made the target the least prominent thing on a card whose
   whole job is to say whether the target is being met. Here it is said
   once in words, with the distance still to close ("7.4 pts to the 95%
   target"), and marked as a tick on the track and a faint line on the
   trend. A separate "target 95%" label used to say it a third time
   (docs/PORTAL-UX-PLAN.md C1). The number a reader takes away is the
   gap, not the level.

   The whole card is the link, because a KPI you cannot open is a
   headline rather than a starting point. */

import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import Delta from "./ui/Delta";
import InfoTip from "./ui/InfoTip";
import StatusChip from "./ui/StatusChip";
import TargetSpark from "./ui/TargetSpark";
import { rateBand, type Band } from "./ui/health";
import { distributionDetail, rateBandDetail, scoreBandDetail } from "@/lib/market/bandDetail";
import WatchEye from "./WatchEye";
import { count } from "@/lib/format";
import { ConfidenceBadge } from "@/components/vemi/ConfidenceBadge";
import type { Watch as WatchRecord, WatchScope } from "@/lib/market/watchlist";

export default function KpiCard({
  label,
  value,
  unit = "%",
  target,
  trend,
  delta,
  deltaFloor,
  href,
  band,
  explain,
  spread,
  isScore,
  watch,
  size = "compact",
  deltaLabel,
  basis,
  limited,
}: {
  label: string;
  /* Null when the scope has nothing to measure: the tile then says
     "No reading" rather than reporting 0% and a Critical band. */
  value: number | null;
  unit?: string;
  target: number;
  trend: number[];
  /* Null when either cycle has no reading for this scope. */
  delta: number | null;
  deltaFloor: number;
  href: string;
  band?: Band;
  /* How the figure is derived. Every tile carries one: a rate whose
     denominator is unstated is a number a reader has to take on
     trust. */
  explain?: ReactNode;
  /* Per-outlet values behind the headline, so the chip can show how
     the market is actually spread rather than only its average. */
  spread?: number[];
  /* Composites band on their own scale rather than against a target. */
  isScore?: boolean;
  /* Which measure this tile is and which cycle it is reading, so the
     figure can be pinned with an honest baseline. Omitted where a tile
     shows something the watchlist cannot recompute. */
  watch?: { kpi: WatchRecord["kpi"]; month: string; scope?: WatchScope };
  /* `hero`: the first KPI row of a page (56px figure). `compact`: a
     secondary grid (36px). Both are on the brand scale. */
  size?: "hero" | "compact";
  /* The named comparison window, e.g. "vs Aug 2026" (plan D5). */
  deltaLabel?: string;
  /* The basis line: "Data through 21 Sep 2026 · 742 outlets". */
  basis?: string;
  /* Too few audited outlets for the figure to be read as the market
     (plan D4: the same floor the insight rules use for "limited"). */
  limited?: boolean;
}) {
  const measured = value !== null;
  const level = value ?? 0;
  const resolved = band ?? rateBand(level, target);
  const gap = Math.round((target - level) * 10) / 10;
  const met = gap <= 0;

  /* The track runs to the target, not to 100 — the reader is being
     asked about the distance to the goal, and a bar that always has
     empty space to the right of a met target reads as failure. */
  const ceiling = Math.max(target, level) * 1.06;
  const fill = measured ? Math.max(0, Math.min(100, (level / ceiling) * 100)) : 0;
  const mark = Math.max(0, Math.min(100, (target / ceiling) * 100));

  return (
    /* The whole tile is a link, but the explanation is a button, and a
       button inside an anchor is neither valid nor operable. So the
       link is an overlay underneath the content and the controls sit
       above it. */
    <article
      className={`vm-kpi ${size === "compact" ? "vm-kpi--compact" : ""} group relative transition-shadow hover:z-20 hover:shadow-pill focus-within:z-20 focus-within:shadow-pill`}
    >
      <Link
        href={href}
        aria-label={`Open ${label} in Performance`}
        className="absolute inset-0 z-0 rounded-lg outline-none"
      />

      {/* The label owns its own line; the status moved down beside the
          movement figure, where it has room (it clipped every tile at
          1280px when it shared this row). */}
      <div className="vm-kpi__top relative z-10">
        <span className="min-w-0 truncate text-[15px] font-semibold text-text">{label}</span>
        <span className="relative z-10 flex shrink-0 items-center gap-1">
          {explain && <InfoTip label={`How ${label} is measured`}>{explain}</InfoTip>}
          {watch && (
            <WatchEye
              kpi={watch.kpi}
              scope={watch.scope ?? {}}
              value={level}
              target={target}
              month={watch.month}
              size="sm"
            />
          )}
        </span>
      </div>

      <div className="pointer-events-none flex items-end justify-between gap-3">
        <span className="vm-kpi__value">
          {measured ? (
            <>
              {value}
              {unit && <span className="vm-kpi__unit">{unit}</span>}
            </>
          ) : (
            <span className="text-text-muted">—</span>
          )}
        </span>
        <TargetSpark
          points={trend}
          target={target}
          fluid
          height={size === "hero" ? 60 : 46}
          color={measured && resolved === "critical" ? "var(--vm-status-critical-fill)" : undefined}
        />
      </div>

      {/* value against target, drawn: the track runs past the target so
          a met goal does not read as an empty bar */}
      <div
        className={`vm-gauge ${measured ? `vm-gauge--${resolved}` : ""} mt-1`}
        role="img"
        aria-label={
          measured
            ? `${value}${unit} against a target of ${target}${unit}`
            : `No reading against a target of ${target}${unit}`
        }
      >
        <div className="vm-gauge__fill" style={{ "--pct": `${fill}%` } as CSSProperties} />
        <span className="vm-gauge__target" style={{ insetInlineStart: `${mark}%` }} />
      </div>

      <div className="text-sm">
        {/* The distance between two rates is in points, not percent:
            92.6% against a 95% target is 2.4 pts short, not "2.4%". The
            target travels in the same sentence. */}
        {measured ? (
          <span className={`font-medium ${met ? "text-delta-better" : "text-text"}`}>
            {met
              ? `${count(Math.abs(gap), "pt")} above the ${target}${unit} target`
              : `${count(gap, "pt")} to the ${target}${unit} target`}
          </span>
        ) : (
          <span className="font-medium text-text-muted">
            No reading in this scope · target {target}
            {unit}
          </span>
        )}
      </div>

      <div className="vm-kpi__meta">
        {/* Above the overlay link, so the chip can be hovered and
            focused without navigating. */}
        {measured && (
          <span className="relative z-10">
            <StatusChip
              band={resolved}
              size="sm"
              detail={
                isScore
                  ? scoreBandDetail(level)
                  : spread && spread.length
                    ? distributionDetail(spread, target, unit)
                    : rateBandDetail(level, target, unit)
              }
              title={spread && spread.length && !isScore ? `${label}: where the market sits` : undefined}
            />
          </span>
        )}
        <span className="pointer-events-none">
          {delta === null ? (
            <span className="text-[13px] text-text-muted">
              No comparison {deltaLabel ?? "vs the prior cycle"}
            </span>
          ) : (
            <Delta value={delta} floor={deltaFloor} better="up" label={deltaLabel ?? "vs the prior cycle"} />
          )}
        </span>
      </div>

      {(basis || limited) && (
        <div className="vm-kpi__foot flex flex-wrap items-center justify-between gap-2">
          {basis && <span>{basis}</span>}
          {limited && (
            <span className="relative z-10">
              <ConfidenceBadge level="stale" size="sm">Limited sample</ConfidenceBadge>
            </span>
          )}
        </div>
      )}
    </article>
  );
}
