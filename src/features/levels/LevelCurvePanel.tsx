import { lazy, Suspense, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, Info } from "lucide-react";

import type { Injection } from "@/hooks/useInjections";
import type { Protocol } from "@/hooks/useProtocols";
import { formatNumber } from "@/lib/format";
import {
  ESTERS,
  levelAt,
  normalizeEsterKey,
  steadyStateBand,
  type Shot,
} from "@/lib/pk";
import { dateKey, generateScheduleInRange, startOfDay } from "@/lib/schedule";
import type { LevelChartPoint } from "@/features/levels/LevelCurveChart";

const LevelCurveChart = lazy(() =>
  import("@/features/levels/LevelCurveChart").then((m) => ({
    default: m.LevelCurveChart,
  })),
);

const DAY_MS = 24 * 60 * 60 * 1000;
const PAST_DAYS = 14;
const FUTURE_DAYS = 42;
const STEP_HOURS = 6;

type LevelCurvePanelProps = {
  activeProtocol: Protocol;
  injections: Injection[]; // clean (non-trashed) injections, all protocols
  today: Date;
};

export function LevelCurvePanel({
  activeProtocol,
  injections,
  today,
}: LevelCurvePanelProps) {
  const [showMethodology, setShowMethodology] = useState(false);

  const ester = ESTERS[normalizeEsterKey(activeProtocol.esterKey)];
  const mgPerInjection =
    activeProtocol.doseMl * activeProtocol.concentrationMgPerMl;

  const { points, bandLow, bandHigh, todayMs, currentPct } = useMemo(() => {
    const todayStart = startOfDay(today).getTime();
    const windowStart = todayStart - PAST_DAYS * DAY_MS;
    const windowEnd = todayStart + FUTURE_DAYS * DAY_MS;

    // Logged shots for the active protocol (every past shot still
    // contributes; old ones decay to ~nothing on their own).
    const loggedShots: Shot[] = injections
      .filter(
        (log) =>
          log.protocolId === activeProtocol.id &&
          log.date.getTime() <= windowEnd,
      )
      .map((log) => ({
        timeMs: log.date.getTime(),
        doseMg: Number.isFinite(log.doseMg)
          ? log.doseMg
          : log.doseMl * log.concentrationMgPerMl,
        ester,
      }));

    const loggedDays = new Set(
      loggedShots.map((shot) => dateKey(new Date(shot.timeMs))),
    );

    // Future scheduled shots (skip days already logged ahead of time).
    const projectedShots: Shot[] = generateScheduleInRange(
      activeProtocol.startDate,
      activeProtocol.intervalDays,
      new Date(todayStart),
      new Date(windowEnd),
      activeProtocol.endDate ?? null,
    )
      .filter(
        (date) => date.getTime() >= todayStart && !loggedDays.has(dateKey(date)),
      )
      .map((date) => ({
        timeMs: date.getTime(),
        doseMg: mgPerInjection,
        ester,
      }));

    const band = steadyStateBand(
      mgPerInjection,
      activeProtocol.intervalDays,
      ester,
    );
    const scale = band.average > 0 ? 100 / band.average : 0;

    const allShots = [...loggedShots, ...projectedShots];
    const stepMs = STEP_HOURS * 60 * 60 * 1000;
    const chartPoints: LevelChartPoint[] = [];
    for (let t = windowStart; t <= windowEnd; t += stepMs) {
      const historyLevel = levelAt(loggedShots, t) * scale;
      const fullLevel = levelAt(allShots, t) * scale;
      chartPoints.push({
        timeMs: t,
        history: t <= todayStart ? Math.round(historyLevel * 10) / 10 : null,
        projection: t >= todayStart ? Math.round(fullLevel * 10) / 10 : null,
      });
    }

    return {
      points: chartPoints,
      bandLow: Math.round(band.trough * scale),
      bandHigh: Math.round(band.peak * scale),
      todayMs: todayStart,
      currentPct: Math.round(levelAt(loggedShots, todayStart) * scale),
    };
  }, [activeProtocol, injections, ester, mgPerInjection, today]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.65 }}
      className="card-soft p-4 hover-lift"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-white/70">
            Level curve
          </p>
          <p className="text-lg font-semibold text-white font-display tracking-[0.08em] uppercase">
            Estimated T
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-primary">{currentPct}%</p>
          <p className="text-[10px] uppercase tracking-widest text-white/50">
            of steady state
          </p>
        </div>
      </div>

      <div className="mt-3">
        <Suspense fallback={<div className="h-44" aria-hidden />}>
          <LevelCurveChart
            points={points}
            bandLow={bandLow}
            bandHigh={bandHigh}
            todayMs={todayMs}
          />
        </Suspense>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] uppercase tracking-widest text-white/50">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-4 h-0.5 bg-primary rounded" />
          Logged
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className="inline-block w-4 h-0.5 rounded"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, #F97316 0 4px, transparent 4px 7px)",
            }}
          />
          Projected
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-4 h-2 bg-secondary/15 border border-secondary/30 rounded-sm" />
          Steady-state band
        </span>
        <span className="ml-auto text-white/40 normal-case tracking-normal">
          {ester.label} · {formatNumber(mgPerInjection)} mg / E
          {activeProtocol.intervalDays}D
        </span>
      </div>

      <button
        type="button"
        onClick={() => setShowMethodology((prev) => !prev)}
        className="mt-3 flex w-full items-center gap-2 text-left text-xs text-white/50 hover:text-white/80 transition-colors"
      >
        <Info className="size-3.5 shrink-0" />
        <span className="flex-1">
          Rough estimate — not medical advice. Rely on bloodwork.
        </span>
        <ChevronDown
          className={`size-3.5 shrink-0 transition-transform ${showMethodology ? "rotate-180" : ""}`}
        />
      </button>
      {showMethodology && (
        <p className="mt-2 text-xs leading-relaxed text-white/50">
          Curve is a one-compartment pharmacokinetic model (Bateman function)
          using published depot half-lives ({ester.label.toLowerCase()} t½ ≈{" "}
          {ester.halfLifeDays} days) and each shot's testosterone content.
          Values are relative to your protocol's theoretical steady-state
          average (100%) — never absolute blood levels. Individual absorption,
          clearance, and response vary widely.
        </p>
      )}
    </motion.div>
  );
}
