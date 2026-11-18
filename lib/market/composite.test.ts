/* One execution score, everywhere (plan D9).

   The app computes the composite in ./composite.ts; the generator
   computes the trend history in scripts/build-market-data.mjs. They are
   two implementations of one definition, so this file holds them to the
   same numbers: every month, every governorate, every KPI. */

import { describe, expect, it } from "vitest";
import { EMPTY_FILTERS, applyFilters, kpiReadings } from "./filters";
import { governorateHealth } from "./governorateHealth";
import { buildReport } from "./report";
import { governorates, loadMonth, months, trends } from "./index";

const KEYS = ["score", "availability", "shelfShare", "assortment", "price", "posm"] as const;

describe("the execution score has one definition", () => {
  it("gives a governorate the same score on its card as on the tile filtered to it", async () => {
    const view = applyFilters(EMPTY_FILTERS, await loadMonth(EMPTY_FILTERS.month));
    for (const row of governorateHealth(view)) {
      const scoped = applyFilters({ ...EMPTY_FILTERS, governorates: [row.governorateId] }, await loadMonth(EMPTY_FILTERS.month));
      expect(scoped.kpi.score, row.name).toBe(row.score);
    }
  });

  it("ends every trend line exactly on the figure the app computes for that month", async () => {
    for (const month of months) {
      const data = await loadMonth(month.id);
      const point = trends.market.find((p) => p.month === month.id)!;
      const now = kpiReadings(applyFilters({ ...EMPTY_FILTERS, month: month.id }, data));
      for (const key of KEYS) expect(point[key], `${month.id} ${key}`).toBe(now[key]);

      for (const city of governorates) {
        const cityPoint = trends.byGovernorate[city.id].find((p) => p.month === month.id)!;
        const cityNow = kpiReadings(
          applyFilters({ ...EMPTY_FILTERS, month: month.id, governorates: [city.id] }, data)
        );
        for (const key of KEYS) expect(cityPoint[key], `${month.id} ${city.id} ${key}`).toBe(cityNow[key]);
      }
    }
  });

  it("gives the monthly report the same governorate scores as the dashboard cards", async () => {
    const view = applyFilters(EMPTY_FILTERS, await loadMonth(EMPTY_FILTERS.month));
    const cards = new Map(governorateHealth(view).map((row) => [row.governorateId, row.score]));
    const report = buildReport(view);
    expect(report.governorates.length).toBe(cards.size);
    for (const city of report.governorates) expect(city.score, city.id).toBe(cards.get(city.id));
  });
});
