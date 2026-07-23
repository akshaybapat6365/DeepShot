/**
 * Rough pharmacokinetic model for depot testosterone esters.
 *
 * One-compartment model with first-order absorption (Bateman function):
 *   level(t) = dose · tFraction · (ka / (ka − ke)) · (e^(−ke·t) − e^(−ka·t))
 * where ke/ka derive from the elimination and absorption half-lives.
 *
 * Output is RELATIVE only — the app never shows ng/dL. Individual clearance,
 * bioavailability, and volume of distribution vary far too much for absolute
 * numbers; curves are normalized to the active protocol's steady-state
 * average (= 100%). This is an educational estimate, not medical data.
 */

export type EsterKey =
  | "propionate"
  | "enanthate"
  | "cypionate"
  | "undecanoate";

export type EsterInfo = {
  key: EsterKey;
  label: string;
  /** Elimination half-life in days (depot IM, literature midpoints). */
  halfLifeDays: number;
  /** Absorption half-life in days (depot release). */
  absorptionHalfLifeDays: number;
  /** Weight fraction of the ester that is testosterone. */
  tFraction: number;
};

export const ESTERS: Record<EsterKey, EsterInfo> = {
  propionate: {
    key: "propionate",
    label: "Propionate",
    halfLifeDays: 0.8,
    absorptionHalfLifeDays: 0.35,
    tFraction: 0.8,
  },
  enanthate: {
    key: "enanthate",
    label: "Enanthate",
    halfLifeDays: 4.5,
    absorptionHalfLifeDays: 0.7,
    tFraction: 0.7,
  },
  cypionate: {
    key: "cypionate",
    label: "Cypionate",
    halfLifeDays: 5.0,
    absorptionHalfLifeDays: 0.7,
    tFraction: 0.69,
  },
  undecanoate: {
    key: "undecanoate",
    label: "Undecanoate",
    halfLifeDays: 20.9,
    absorptionHalfLifeDays: 3.0,
    tFraction: 0.61,
  },
};

export const DEFAULT_ESTER: EsterKey = "enanthate";

export const normalizeEsterKey = (key?: string | null): EsterKey =>
  key && key in ESTERS ? (key as EsterKey) : DEFAULT_ESTER;

const LN2 = Math.log(2);
const DAY_MS = 24 * 60 * 60 * 1000;

/** Relative testosterone contribution of one shot, `daysSince` days later. */
export function shotContribution(
  doseMg: number,
  ester: EsterInfo,
  daysSince: number,
): number {
  if (daysSince < 0 || doseMg <= 0) return 0;
  const ke = LN2 / ester.halfLifeDays;
  const ka = LN2 / ester.absorptionHalfLifeDays;
  if (ka === ke) {
    // Degenerate Bateman case: dose · tf · ka · t · e^(−ka·t)
    return (
      doseMg * ester.tFraction * ka * daysSince * Math.exp(-ka * daysSince)
    );
  }
  return (
    doseMg *
    ester.tFraction *
    (ka / (ka - ke)) *
    (Math.exp(-ke * daysSince) - Math.exp(-ka * daysSince))
  );
}

export type Shot = {
  timeMs: number;
  doseMg: number;
  ester: EsterInfo;
};

/** Superposed level of many shots at one instant. */
export function levelAt(shots: Shot[], timeMs: number): number {
  let total = 0;
  for (const shot of shots) {
    total += shotContribution(
      shot.doseMg,
      shot.ester,
      (timeMs - shot.timeMs) / DAY_MS,
    );
  }
  return total;
}

export type LevelPoint = { timeMs: number; level: number };

export function levelSeries(
  shots: Shot[],
  startMs: number,
  endMs: number,
  stepHours = 6,
): LevelPoint[] {
  const stepMs = stepHours * 60 * 60 * 1000;
  const points: LevelPoint[] = [];
  for (let t = startMs; t <= endMs; t += stepMs) {
    points.push({ timeMs: t, level: levelAt(shots, t) });
  }
  return points;
}

export type SteadyStateBand = {
  trough: number;
  peak: number;
  average: number;
};

/**
 * Steady-state trough/peak/average for `doseMg` every `intervalDays`,
 * from the closed-form geometric-series superposition of infinitely many
 * prior doses, sampled across one dosing interval.
 */
export function steadyStateBand(
  doseMg: number,
  intervalDays: number,
  ester: EsterInfo,
): SteadyStateBand {
  if (doseMg <= 0 || intervalDays <= 0) {
    return { trough: 0, peak: 0, average: 0 };
  }
  const ke = LN2 / ester.halfLifeDays;
  const ka = LN2 / ester.absorptionHalfLifeDays;
  const tau = intervalDays;
  const rE = Math.exp(-ke * tau);
  const rA = Math.exp(-ka * tau);

  const levelWithinCycle = (t: number) =>
    doseMg *
    ester.tFraction *
    (ka / (ka - ke)) *
    (Math.exp(-ke * t) / (1 - rE) - Math.exp(-ka * t) / (1 - rA));

  const SAMPLES = 200;
  let min = Infinity;
  let max = -Infinity;
  let sum = 0;
  for (let i = 0; i < SAMPLES; i++) {
    const level = levelWithinCycle((i / SAMPLES) * tau);
    min = Math.min(min, level);
    max = Math.max(max, level);
    sum += level;
  }
  return { trough: min, peak: max, average: sum / SAMPLES };
}
