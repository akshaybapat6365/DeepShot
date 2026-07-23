import { describe, expect, it } from "vitest";

import {
  ESTERS,
  levelAt,
  levelSeries,
  normalizeEsterKey,
  shotContribution,
  steadyStateBand,
  type Shot,
} from "./pk";

const DAY_MS = 24 * 60 * 60 * 1000;
const enanthate = ESTERS.enanthate;

describe("shotContribution", () => {
  it("is zero before the shot and for zero dose", () => {
    expect(shotContribution(100, enanthate, -0.5)).toBe(0);
    expect(shotContribution(0, enanthate, 3)).toBe(0);
  });

  it("rises to a peak then decays", () => {
    const early = shotContribution(100, enanthate, 0.2);
    const peakish = shotContribution(100, enanthate, 2);
    const late = shotContribution(100, enanthate, 12);
    expect(peakish).toBeGreaterThan(early);
    expect(peakish).toBeGreaterThan(late);
  });

  it("halves roughly per elimination half-life well after the peak", () => {
    // Far past absorption, decay is governed by ke.
    const at3 = shotContribution(100, enanthate, 15);
    const at4 = shotContribution(100, enanthate, 15 + enanthate.halfLifeDays);
    expect(at4 / at3).toBeCloseTo(0.5, 1);
  });

  it("propionate clears far faster than undecanoate", () => {
    const prop = shotContribution(100, ESTERS.propionate, 7);
    const und = shotContribution(100, ESTERS.undecanoate, 7);
    expect(prop).toBeLessThan(und / 10);
  });
});

describe("levelAt / levelSeries superposition", () => {
  it("superposes additively", () => {
    const a: Shot = { timeMs: 0, doseMg: 100, ester: enanthate };
    const b: Shot = { timeMs: 3 * DAY_MS, doseMg: 100, ester: enanthate };
    const t = 5 * DAY_MS;
    expect(levelAt([a, b], t)).toBeCloseTo(
      levelAt([a], t) + levelAt([b], t),
      10,
    );
  });

  it("produces an inclusive, evenly-stepped series", () => {
    const shots: Shot[] = [{ timeMs: 0, doseMg: 100, ester: enanthate }];
    const series = levelSeries(shots, 0, 2 * DAY_MS, 12);
    expect(series).toHaveLength(5); // 0h, 12h, 24h, 36h, 48h
    expect(series[0].level).toBe(0); // t=0: nothing absorbed yet
    expect(series[2].level).toBeGreaterThan(0);
  });
});

describe("steadyStateBand", () => {
  it("brackets the running level after ~5 half-lives of dosing", () => {
    const doseMg = 70;
    const interval = 3.5;
    const band = steadyStateBand(doseMg, interval, enanthate);

    // Simulate 10 weeks of E3.5D shots, then check a mid-cycle level.
    const shots: Shot[] = [];
    for (let day = 0; day <= 70; day += interval) {
      shots.push({ timeMs: day * DAY_MS, doseMg, ester: enanthate });
    }
    const level = levelAt(shots, 71 * DAY_MS);
    expect(level).toBeGreaterThan(band.trough * 0.95);
    expect(level).toBeLessThan(band.peak * 1.05);
    expect(band.average).toBeGreaterThan(band.trough);
    expect(band.average).toBeLessThan(band.peak);
  });

  it("smaller intervals give flatter bands for the same weekly dose", () => {
    // 140 mg/week: ED 20 mg vs E7D 140 mg.
    const daily = steadyStateBand(20, 1, enanthate);
    const weekly = steadyStateBand(140, 7, enanthate);
    const dailySwing = (daily.peak - daily.trough) / daily.average;
    const weeklySwing = (weekly.peak - weekly.trough) / weekly.average;
    expect(dailySwing).toBeLessThan(weeklySwing);
    // Same weekly input → comparable averages.
    expect(daily.average / weekly.average).toBeCloseTo(1, 1);
  });

  it("returns zeros for invalid input", () => {
    expect(steadyStateBand(0, 3.5, enanthate).average).toBe(0);
    expect(steadyStateBand(100, 0, enanthate).peak).toBe(0);
  });
});

describe("normalizeEsterKey", () => {
  it("defaults unknown/missing keys to enanthate", () => {
    expect(normalizeEsterKey(undefined)).toBe("enanthate");
    expect(normalizeEsterKey("bogus")).toBe("enanthate");
    expect(normalizeEsterKey("cypionate")).toBe("cypionate");
  });
});
