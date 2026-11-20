/* Status is a state, not a colour. One function decides it from a
   figure and its target, and every surface — pill, marker, table cell,
   score ring, the report and the release builder — reads that decision,
   so a POS that is "Needs attention" on the map cannot be green in the
   table.

   The four bands are the PRD's: Strong, Average, Needs Attention,
   Critical. The colours live with the components
   (components/market/ui/health.ts); the rules live here, so code with
   no UI can band a figure the same way. */

export type Band = "strong" | "average" | "attention" | "critical";

export const BAND_LABEL: Record<Band, string> = {
  strong: "Strong",
  average: "Average",
  attention: "Needs attention",
  critical: "Critical",
};

/* Score bands, from the execution score's own scale. */
export const SCORE_BANDS: { band: Band; min: number }[] = [
  { band: "strong", min: 85 },
  { band: "average", min: 70 },
  { band: "attention", min: 55 },
  { band: "critical", min: 0 },
];

export function scoreBand(score: number): Band {
  return SCORE_BANDS.find((b) => score >= b.min)!.band;
}

/* A rate against its target: at or above target is strong, and each
   step below widens by a tenth of the target. Relative rather than
   absolute, so the same function reads availability (target 95) and
   POSM compliance (target 70) without a table of special cases. */
export function rateBand(value: number, target: number): Band {
  if (value >= target) return "strong";
  const step = target * 0.1;
  if (value >= target - step) return "average";
  if (value >= target - step * 2) return "attention";
  return "critical";
}

/* Movement is judged against a detection floor, not against zero. A
   change smaller than the floor is noise from the rotating panel and
   must read as flat, whatever its sign. */
export function isMaterial(delta: number, floor: number): boolean {
  return Math.abs(delta) >= floor;
}
