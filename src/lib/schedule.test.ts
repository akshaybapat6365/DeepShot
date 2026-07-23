import { describe, expect, it } from "vitest";

import {
  addDays,
  alignToRangeStart,
  buildMonthGrid,
  dateKey,
  generateScheduleInRange,
  isSameDay,
  startOfDay,
} from "./schedule";

// Characterization tests locking the deployed app's behavior — with one
// deliberate exception: fractional intervals. The deployed code truncated 3.5
// to 3 via setDate(), so E3.5D drifted onto an every-3-days cadence instead of
// the twice-weekly Mon/Thu pattern its mg/week math assumes. The E3.5D tests
// below assert the FIXED alternating 3/4-day behavior.

const d = (iso: string) => {
  const [y, m, day] = iso.split("-").map(Number);
  return new Date(y, m - 1, day);
};

const keys = (dates: Date[]) => dates.map((x) => dateKey(x));

describe("startOfDay / addDays / isSameDay / dateKey", () => {
  it("startOfDay strips time-of-day in local time", () => {
    const noon = new Date(2026, 5, 15, 12, 34, 56);
    expect(startOfDay(noon).getTime()).toBe(new Date(2026, 5, 15).getTime());
  });

  it("addDays handles month and year boundaries", () => {
    expect(isSameDay(addDays(d("2026-01-31"), 1), d("2026-02-01"))).toBe(true);
    expect(isSameDay(addDays(d("2026-12-31"), 1), d("2027-01-01"))).toBe(true);
    expect(isSameDay(addDays(d("2026-03-01"), -1), d("2026-02-28"))).toBe(true);
  });

  it("addDays carries fractional days as half-day offsets (E3.5D mechanics)", () => {
    const start = d("2026-06-01");
    const plus35 = addDays(start, 3.5);
    // Lands 12h into day 3: same calendar day as June 4.
    expect(dateKey(plus35)).toBe(dateKey(d("2026-06-04")));
    const plus7 = addDays(plus35, 3.5);
    expect(dateKey(plus7)).toBe(dateKey(d("2026-06-08")));
  });
});

describe("generateScheduleInRange", () => {
  const range = { start: d("2026-06-01"), end: d("2026-06-30") };

  it("returns empty for non-positive intervals", () => {
    expect(
      generateScheduleInRange(d("2026-06-01"), 0, range.start, range.end),
    ).toEqual([]);
    expect(
      generateScheduleInRange(d("2026-06-01"), -2, range.start, range.end),
    ).toEqual([]);
  });

  it("generates every-day (ED) schedules", () => {
    const dates = generateScheduleInRange(
      d("2026-06-10"),
      1,
      range.start,
      range.end,
    );
    expect(dates).toHaveLength(21); // Jun 10..30 inclusive
    expect(dateKey(dates[0])).toBe(dateKey(d("2026-06-10")));
    expect(dateKey(dates.at(-1)!)).toBe(dateKey(d("2026-06-30")));
  });

  it("generates EOD schedules aligned to the protocol start, not the range", () => {
    // Start May 31 (odd offset into June range), every 2 days.
    const dates = generateScheduleInRange(
      d("2026-05-31"),
      2,
      range.start,
      range.end,
    );
    // May 31 + 2n → Jun 2, 4, 6, ... within range.
    expect(dateKey(dates[0])).toBe(dateKey(d("2026-06-02")));
    expect(dateKey(dates[1])).toBe(dateKey(d("2026-06-04")));
    expect(dates).toHaveLength(15);
  });

  it("E3.5D produces the alternating 3/4-day (Mon/Thu) cadence", () => {
    // Monday June 1, 2026, interval 3.5 days.
    const dates = generateScheduleInRange(
      d("2026-06-01"),
      3.5,
      range.start,
      range.end,
    );
    const expected = [
      d("2026-06-01"), // Mon
      d("2026-06-04"), // Thu (+3.5 → Thu 12:00)
      d("2026-06-08"), // Mon (+3.5 → Mon 00:00)
      d("2026-06-11"), // Thu
      d("2026-06-15"), // Mon
      d("2026-06-18"), // Thu
      d("2026-06-22"), // Mon
      d("2026-06-25"), // Thu
      d("2026-06-29"), // Mon
    ];
    expect(keys(dates)).toEqual(keys(expected));
    // Every shot lands Monday (1) or Thursday (4).
    for (const date of dates) {
      expect([1, 4]).toContain(startOfDay(date).getDay());
    }
  });

  it("clamps to the protocol end date but still shows past cycles", () => {
    const ended = generateScheduleInRange(
      d("2026-06-01"),
      7,
      range.start,
      range.end,
      d("2026-06-15"),
    );
    expect(keys(ended)).toEqual(keys([d("2026-06-01"), d("2026-06-08"), d("2026-06-15")]));

    // End limit before the visible range: current behavior falls back to the
    // range end so past cycles remain visible on the calendar.
    const past = generateScheduleInRange(
      d("2026-05-01"),
      7,
      range.start,
      range.end,
      d("2026-05-20"),
    );
    expect(past.length).toBeGreaterThan(0);
    expect(dateKey(past[0])).toBe(dateKey(d("2026-06-05")));
  });

  it("never schedules before the protocol start date", () => {
    const dates = generateScheduleInRange(
      d("2026-06-20"),
      2,
      range.start,
      range.end,
    );
    expect(dateKey(dates[0])).toBe(dateKey(d("2026-06-20")));
  });
});

describe("alignToRangeStart", () => {
  it("returns the start unchanged when the range begins before it", () => {
    const start = d("2026-06-10");
    expect(alignToRangeStart(start, 2, d("2026-06-01")).getTime()).toBe(
      start.getTime(),
    );
  });

  it("advances to the first on-cadence date at or after the range start", () => {
    const aligned = alignToRangeStart(d("2026-05-01"), 7, d("2026-06-01"));
    // May 1 + 7n → Jun 5 is the first stop ≥ Jun 1.
    expect(dateKey(aligned)).toBe(dateKey(d("2026-06-05")));
  });
});

describe("buildMonthGrid", () => {
  it("always yields 42 cells starting on a Sunday", () => {
    const { grid, rangeStart, rangeEnd } = buildMonthGrid(d("2026-06-15"));
    expect(grid).toHaveLength(42);
    expect(rangeStart.getDay()).toBe(0);
    expect(dateKey(rangeStart)).toBe(dateKey(grid[0].date));
    expect(dateKey(rangeEnd)).toBe(dateKey(grid[41].date));
  });

  it("flags current-month membership correctly", () => {
    const { grid } = buildMonthGrid(d("2026-06-15"));
    const juneCells = grid.filter((cell) => cell.isCurrentMonth);
    expect(juneCells).toHaveLength(30);
    expect(grid[0].isCurrentMonth).toBe(false); // May 31 leads the grid
  });

  it("covers February in a non-leap year", () => {
    const { grid } = buildMonthGrid(d("2026-02-10"));
    expect(grid.filter((c) => c.isCurrentMonth)).toHaveLength(28);
  });
});
