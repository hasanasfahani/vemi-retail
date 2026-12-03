import { describe, expect, it } from "vitest";
import { asOf, monthShort, priorMonthId, vsPrior, dayMonth } from "./asOf";
import { contract } from "./index";

describe("asOf", () => {
  it("names the prior month as the comparison window", () => {
    expect(priorMonthId(contract.currentMonth)).toBe("2026-08");
    expect(vsPrior()).toBe("vs Aug 2026");
    expect(monthShort("2026-09")).toBe("Sep 2026");
  });
  it("dates the open cycle by its elapsed days and a closed one by month", () => {
    expect(asOf()).toBe(`Data through ${contract.daysElapsed} Sep 2026`);
    expect(asOf("2026-07")).toBe("Jul 2026 cycle");
  });
});

describe("dayMonth", () => {
  it("reads a visit date the way the copy writes dates", () => {
    expect(dayMonth("2026-09-13")).toBe("13 Sep");
    expect(dayMonth("2026-09-05")).toBe("5 Sep");
  });
  it("leaves a date it can't read as it was", () => {
    expect(dayMonth("2031-02-13")).toBe("2031-02-13");
  });
});
