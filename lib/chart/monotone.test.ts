import { describe, expect, it } from "vitest";
import { monotonePath, toPoints } from "./monotone";

/* Samples the cubic segments of a path so overshoot can be checked. */
function sampleY(d: string): number[] {
  const nums = d.replace(/[MC]/g, " ").trim().split(/[\s,]+/).map(Number);
  const ys: number[] = [];
  let [x0, y0] = [nums[0], nums[1]];
  for (let i = 2; i + 5 < nums.length + 1; i += 6) {
    const [, c1y, , c2y, x1, y1] = nums.slice(i, i + 6);
    for (let t = 0; t <= 1; t += 0.05) {
      const u = 1 - t;
      ys.push(u * u * u * y0 + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * y1);
    }
    [x0, y0] = [x1, y1];
  }
  void x0;
  return ys;
}

describe("monotonePath", () => {
  it("passes through every point", () => {
    const pts = toPoints([89.6, 89.9, 89.0, 88.4, 87.9, 87.6], { x: 0, y: 0, w: 500, h: 100 }, { min: 80, max: 95 });
    const d = monotonePath(pts);
    for (const [x, y] of pts) expect(d).toContain(`${Math.round(x * 100) / 100},${Math.round(y * 100) / 100}`);
  });

  it("never goes beyond the data's own range (no invented peaks)", () => {
    const values = [10, 40, 38, 90, 20, 21, 80];
    const pts = toPoints(values, { x: 0, y: 0, w: 600, h: 200 }, { min: 0, max: 100 });
    const ys = sampleY(monotonePath(pts));
    const top = Math.min(...pts.map((p) => p[1]));
    const bottom = Math.max(...pts.map((p) => p[1]));
    for (const y of ys) {
      expect(y).toBeGreaterThanOrEqual(top - 0.01);
      expect(y).toBeLessThanOrEqual(bottom + 0.01);
    }
  });

  it("draws a straight line for two points and nothing for none", () => {
    expect(monotonePath([[0, 0], [10, 10]])).toBe("M0,0L10,10");
    expect(monotonePath([])).toBe("");
  });
});
