import { describe, expect, it } from "vitest";
import { count, fmt, possessive } from "./format";

describe("fmt", () => {
  it("groups thousands with Latin digits whatever the runtime locale", () => {
    expect(fmt(1284560)).toBe("1,284,560");
    expect(fmt(83.3)).toBe("83.3");
  });

  it("holds a fixed number of decimals when asked, so 83 and 83.2 line up", () => {
    expect(fmt(83, 1)).toBe("83.0");
    expect(fmt(83.24, 1)).toBe("83.2");
    expect(fmt(85.6, 0)).toBe("86");
  });
});

describe("count", () => {
  it("uses the singular for exactly one", () => {
    expect(count(1, "outlet")).toBe("1 outlet");
    expect(count(1, "day")).toBe("1 day");
  });

  it("uses the plural for zero and for many, with grouping", () => {
    expect(count(0, "outlet")).toBe("0 outlets");
    expect(count(1284, "outlet")).toBe("1,284 outlets");
  });

  it("takes an irregular plural", () => {
    expect(count(2, "SKU", "SKUs")).toBe("2 SKUs");
    expect(count(3, "facing-day", "facing-days")).toBe("3 facing-days");
  });
});

describe("possessive", () => {
  it("adds 's to a name that does not end in s", () => {
    expect(possessive("Pepsi")).toBe("Pepsi's");
  });

  it("adds only an apostrophe to a name ending in s", () => {
    expect(possessive("Baghdad Soft Drinks")).toBe("Baghdad Soft Drinks'");
  });
});
