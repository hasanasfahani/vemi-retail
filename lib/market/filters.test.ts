import { describe, expect, it } from "vitest";
import { EMPTY_FILTERS, applyFilters, kpiMovement, kpiReadings } from "./filters";
import { current, loadMonth } from "./index";

describe("kpiReadings", () => {
  it("reads every KPI on the full market", () => {
    const r = kpiReadings(applyFilters(EMPTY_FILTERS, current));
    for (const value of Object.values(r)) expect(value).not.toBeNull();
  });

  it("reports no reading, not zero, when the filter selects no audited outlet", () => {
    /* Najaf × Miral: no outlet in the payload. */
    const view = applyFilters({ ...EMPTY_FILTERS, governorates: ["najaf"], retailers: ["Miral"] }, current);
    expect(view.posCount).toBe(0);
    expect(view.kpi.availability).toBe(0);
    for (const value of Object.values(kpiReadings(view))) expect(value).toBeNull();
  });

  it("has no client availability, price or shelf reading when only a rival brand is selected", () => {
    const r = kpiReadings(applyFilters({ ...EMPTY_FILTERS, brands: ["competitor-x"] }, current));
    expect(r.availability).toBeNull();
    expect(r.price).toBeNull();
    expect(r.shelfShare).toBeNull();
    expect(r.score).not.toBeNull();
  });
});

describe("kpiMovement", () => {
  it("compares the filtered scope with the same scope a cycle earlier", async () => {
    const prior = await loadMonth("2026-08");
    const filters = { ...EMPTY_FILTERS, governorates: ["baghdad"] };
    const now = kpiReadings(applyFilters(filters, current));
    const before = kpiReadings(applyFilters({ ...filters, month: "2026-08" }, prior));
    const move = kpiMovement(now, before);
    expect(move.availability).toBeCloseTo(now.availability! - before.availability!, 1);
  });

  it("is null where either cycle has no reading", () => {
    const now = { score: 80, availability: null, shelfShare: 30, assortment: 90, price: 88, posm: 70 };
    const move = kpiMovement(now, null);
    expect(Object.values(move).every((v) => v === null)).toBe(true);
    expect(kpiMovement(now, now).availability).toBeNull();
    expect(kpiMovement(now, now).score).toBe(0);
  });
});
