export const DAY_MS = 24 * 60 * 60 * 1000;

export const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

// `days` may be fractional (E3.5D protocols pass 3.5). setDate() truncates
// fractions (ToIntegerOrInfinity), which silently turned E3.5D into an
// every-3-days schedule. Whole days go through setDate (DST-safe local
// arithmetic); the fractional remainder is added as milliseconds so +3.5 lands
// 12h into day 3 and the next step lands on day 7 — the alternating 3/4-day
// cadence a twice-weekly protocol needs.
export const addDays = (date: Date, days: number) => {
  const whole = Math.trunc(days);
  const fraction = days - whole;
  const next = new Date(date);
  next.setDate(next.getDate() + whole);
  if (fraction === 0) return next;
  return new Date(next.getTime() + fraction * DAY_MS);
};

export const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export const dateKey = (date: Date) => startOfDay(date).getTime();

export const alignToRangeStart = (
  start: Date,
  interval: number,
  rangeStart: Date,
) => {
  if (rangeStart <= start) return start;
  const diffDays = Math.floor(
    (startOfDay(rangeStart).getTime() - start.getTime()) / DAY_MS,
  );
  const remainder = diffDays % interval;
  const offset = remainder === 0 ? 0 : interval - remainder;
  return addDays(start, diffDays + offset);
};

export const generateScheduleInRange = (
  startDate: Date,
  intervalDays: number,
  rangeStart: Date,
  rangeEnd: Date,
  endLimit?: Date | null,
) => {
  if (intervalDays <= 0) return [];

  const safeStart = startOfDay(startDate);
  const safeRangeStart = startOfDay(rangeStart);
  const safeRangeEnd = startOfDay(rangeEnd);
  const safeEnd = endLimit ? startOfDay(endLimit) : safeRangeEnd;

  // Allow past cycles to show in calendar view even if ended
  const effectiveEnd = safeEnd < safeRangeStart ? safeRangeEnd : safeEnd;
  if (effectiveEnd < safeRangeStart) return [];

  let current = alignToRangeStart(safeStart, intervalDays, safeRangeStart);
  if (current < safeStart) current = safeStart;

  // `current` tracks the exact (possibly half-day-offset) cadence; the emitted
  // dates are normalized to local midnight so day bucketing and range/end
  // comparisons treat a 12:00 stop the same as its calendar day.
  const dates: Date[] = [];
  for (;;) {
    const day = startOfDay(current);
    if (day > safeRangeEnd || day > effectiveEnd) break;
    dates.push(day);
    current = addDays(current, intervalDays);
  }

  return dates;
};

export const buildMonthGrid = (baseDate: Date) => {
  const firstDay = new Date(baseDate.getFullYear(), baseDate.getMonth(), 1);
  const startWeekday = firstDay.getDay();
  const gridStart = addDays(firstDay, -startWeekday);

  const grid = Array.from({ length: 42 }, (_, index) => {
    const date = addDays(gridStart, index);
    return {
      date,
      isCurrentMonth: date.getMonth() === baseDate.getMonth(),
    };
  });

  return {
    grid,
    rangeStart: grid[0].date,
    rangeEnd: grid[grid.length - 1].date,
  };
};
