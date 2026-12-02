/* The execution score as a ring (BRAND.md §7, v2.0: a ring for a single
   share or a score out of 100). The arc takes the score's band, the
   figure sits in the centre, and the band word sits under it: the ring
   is the glance, the word is the fact. The name and props are unchanged
   for its callers. */

import { BandChip } from "@/components/vemi/BandChip";
import { Ring } from "@/components/vemi/Ring";
import { BAND_GAUGE, GAUGE_EDGE, scoreBand } from "./health";

export default function ScoreRing({
  score,
  size = 104,
  caption,
  showBand = true,
}: {
  score: number;
  size?: number;
  caption?: string;
  /* Off where the caller shows its own, interactive band chip. */
  showBand?: boolean;
}) {
  const band = scoreBand(score);
  const value = Math.round(score);
  const figure = size >= 120 ? 34 : size >= 90 ? 28 : 22;
  return (
    <div className="flex flex-col items-start gap-3">
      <Ring
        value={value}
        size={size}
        stroke={Math.round(size / 9)}
        color={BAND_GAUGE[band]}
        edge={band === "average" ? GAUGE_EDGE[band] : undefined}
        label={`Score ${value} of 100`}
      >
        <span className="flex flex-col items-center leading-none">
          <b className="font-bold tabular-nums tracking-[-0.03em] text-text" style={{ fontSize: figure }}>{value}</b>
          <span className="mt-1 text-[11px] font-medium text-text-muted">/ 100</span>
        </span>
      </Ring>
      {showBand && <BandChip band={band} size="sm" />}
      {caption && <span className="-mt-1 text-xs text-text-muted">{caption}</span>}
    </div>
  );
}
