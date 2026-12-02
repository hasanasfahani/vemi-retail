/* Monotone cubic interpolation (Fritsch–Carlson) for the v2.0 smooth
   lines (docs/BRAND-V2-PLAN.md, "Curves"). Monotone, never a spline:
   between two points the curve never overshoots either one, so it
   cannot draw a peak or a dip the data does not have. */

export type Pt = readonly [number, number];

/** SVG path data for a monotone curve through `pts` (x ascending). */
export function monotonePath(pts: readonly Pt[]): string {
  const n = pts.length;
  if (n === 0) return "";
  if (n === 1) return `M${pts[0][0]},${pts[0][1]}`;
  if (n === 2) return `M${pts[0][0]},${pts[0][1]}L${pts[1][0]},${pts[1][1]}`;

  const dx: number[] = [];
  const slope: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx.push(pts[i + 1][0] - pts[i][0]);
    slope.push((pts[i + 1][1] - pts[i][1]) / dx[i]);
  }

  /* Tangents: the harmonic-style mean of neighbouring slopes, zero at a
     local extreme, then clamped so no segment overshoots. */
  const m: number[] = new Array(n);
  m[0] = slope[0];
  m[n - 1] = slope[n - 2];
  for (let i = 1; i < n - 1; i++) {
    m[i] = slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2;
  }
  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / slope[i];
    const b = m[i + 1] / slope[i];
    const h = a * a + b * b;
    if (h > 9) {
      const t = 3 / Math.sqrt(h);
      m[i] = t * a * slope[i];
      m[i + 1] = t * b * slope[i];
    }
  }

  const r = (v: number) => Math.round(v * 100) / 100;
  let d = `M${r(pts[0][0])},${r(pts[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const h = dx[i] / 3;
    d += `C${r(x0 + h)},${r(y0 + m[i] * h)} ${r(x1 - h)},${r(y1 - m[i + 1] * h)} ${r(x1)},${r(y1)}`;
  }
  return d;
}

/** Maps values to points inside a box (y grows downward). */
export function toPoints(
  values: readonly number[],
  box: { x: number; y: number; w: number; h: number },
  domain: { min: number; max: number }
): Pt[] {
  const span = domain.max - domain.min || 1;
  const step = values.length > 1 ? box.w / (values.length - 1) : 0;
  return values.map((v, i) => [box.x + i * step, box.y + box.h - ((v - domain.min) / span) * box.h] as const);
}
