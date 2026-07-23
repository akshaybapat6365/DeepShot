import { describe, expect, it } from "vitest";

import {
  formatDate,
  formatExportDate,
  formatMonth,
  formatNumber,
} from "./format";

describe("format helpers", () => {
  const jun5 = new Date(2026, 5, 5);

  it("formatDate renders short US style", () => {
    expect(formatDate(jun5)).toBe("Jun 5, 2026");
  });

  it("formatMonth renders long month + year", () => {
    expect(formatMonth(jun5)).toBe("June 2026");
  });

  it("formatExportDate is zero-padded ISO-like", () => {
    expect(formatExportDate(jun5)).toBe("2026-06-05");
    expect(formatExportDate(new Date(2026, 11, 25))).toBe("2026-12-25");
  });

  it("formatNumber keeps integers whole, rounds fractions to 1dp, dashes non-finite", () => {
    expect(formatNumber(140)).toBe("140");
    expect(formatNumber(87.5)).toBe("87.5");
    expect(formatNumber(1.26)).toBe("1.3");
    expect(formatNumber(Number.NaN)).toBe("--");
    expect(formatNumber(Infinity)).toBe("--");
  });
});
