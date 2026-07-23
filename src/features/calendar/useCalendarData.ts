import { useMemo } from "react";

import type { Injection } from "@/hooks/useInjections";
import type { Protocol } from "@/hooks/useProtocols";
import {
  DAY_MS,
  addDays,
  buildMonthGrid,
  dateKey,
  generateScheduleInRange,
  startOfDay,
} from "@/lib/schedule";

type CalendarDataInput = {
  protocols: Protocol[];
  injections: Injection[];
  hiddenProtocols: Record<string, boolean>;
  viewDate: Date;
  selectedDate: Date;
  today: Date;
};

/**
 * Every derivation the calendar + cycle panels need, in one place. The memo
 * bodies are moved verbatim from the pre-v2 App.tsx monolith.
 */
export function useCalendarData({
  protocols,
  injections,
  hiddenProtocols,
  viewDate,
  selectedDate,
  today,
}: CalendarDataInput) {
  const protocolsClean = useMemo(
    () => protocols.filter((protocol) => !protocol.isTrashed),
    [protocols],
  );
  const trashedProtocols = useMemo(
    () => protocols.filter((protocol) => protocol.isTrashed),
    [protocols],
  );

  const injectionsClean = useMemo(
    () => injections.filter((injection) => !injection.isTrashed),
    [injections],
  );
  const trashedInjections = useMemo(
    () => injections.filter((injection) => injection.isTrashed),
    [injections],
  );

  const visibleProtocols = useMemo(() => {
    const map: Record<string, boolean> = {};
    protocolsClean.forEach((protocol) => {
      map[protocol.id] = !hiddenProtocols[protocol.id];
    });
    return map;
  }, [protocolsClean, hiddenProtocols]);

  const orderedProtocols = useMemo(() => {
    const active = protocolsClean.filter((protocol) => protocol.isActive);
    const rest = protocolsClean
      .filter((protocol) => !protocol.isActive)
      .sort((a, b) => b.startDate.getTime() - a.startDate.getTime());
    return [...active, ...rest];
  }, [protocolsClean]);

  const protocolLookup = useMemo(() => {
    const map = new Map<string, Protocol>();
    protocolsClean.forEach((protocol) => {
      map.set(protocol.id, protocol);
    });
    return map;
  }, [protocolsClean]);

  const activeProtocol = useMemo(
    () => orderedProtocols.find((protocol) => protocol.isActive) ?? null,
    [orderedProtocols],
  );

  const monthRange = useMemo(() => {
    const start = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
    const end = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0);
    return {
      start: startOfDay(start),
      end: startOfDay(end),
    };
  }, [viewDate]);

  const protocolDoseMap = useMemo(() => {
    const map = new Map<string, number>();
    protocolsClean.forEach((protocol) => {
      map.set(protocol.id, protocol.doseMl * protocol.concentrationMgPerMl);
    });
    return map;
  }, [protocolsClean]);

  const lastLogByProtocol = useMemo(() => {
    const map = new Map<string, Injection>();
    injectionsClean.forEach((log) => {
      if (!protocolLookup.has(log.protocolId)) return;
      const existing = map.get(log.protocolId);
      if (!existing || log.date > existing.date) {
        map.set(log.protocolId, log);
      }
    });
    return map;
  }, [injectionsClean, protocolLookup]);

  const activeLastLog = activeProtocol
    ? lastLogByProtocol.get(activeProtocol.id)
    : null;

  const nextInjectionDate = activeProtocol
    ? activeLastLog
      ? addDays(startOfDay(activeLastLog.date), activeProtocol.intervalDays)
      : startOfDay(activeProtocol.startDate)
    : null;

  const nextInjectionWithinRange =
    activeProtocol && activeProtocol.endDate && nextInjectionDate
      ? nextInjectionDate <= activeProtocol.endDate
      : true;

  const daysRemaining = nextInjectionDate
    ? Math.max(
        0,
        Math.ceil(
          (startOfDay(nextInjectionDate).getTime() -
            startOfDay(new Date()).getTime()) /
            DAY_MS,
        ),
      )
    : null;

  const mgPerInjection = activeProtocol
    ? activeProtocol.doseMl * activeProtocol.concentrationMgPerMl
    : null;
  const mgPerWeek = activeProtocol
    ? activeProtocol.doseMl *
      activeProtocol.concentrationMgPerMl *
      (7 / activeProtocol.intervalDays)
    : null;

  const {
    grid: monthGrid,
    rangeStart,
    rangeEnd,
  } = useMemo(() => buildMonthGrid(viewDate), [viewDate]);

  const scheduleByDate = useMemo(() => {
    const map = new Map<number, string[]>();

    orderedProtocols.forEach((protocol) => {
      if (!visibleProtocols[protocol.id]) return;

      const scheduleDates = generateScheduleInRange(
        protocol.startDate,
        protocol.intervalDays,
        rangeStart,
        rangeEnd,
        protocol.endDate ?? null,
      );

      scheduleDates.forEach((date) => {
        const key = dateKey(date);
        const existing = map.get(key) ?? [];
        existing.push(protocol.id);
        map.set(key, existing);
      });
    });

    return map;
  }, [orderedProtocols, rangeStart, rangeEnd, visibleProtocols]);

  const loggedSummary = useMemo(() => {
    const map = new Map<number, { count: number; totalMg: number }>();
    injectionsClean.forEach((log) => {
      if (!protocolLookup.has(log.protocolId)) return;
      if (!visibleProtocols[log.protocolId]) return;
      const key = dateKey(log.date);
      const entry = map.get(key) ?? { count: 0, totalMg: 0 };
      const doseMg = Number.isFinite(log.doseMg)
        ? log.doseMg
        : log.doseMl * log.concentrationMgPerMl;
      entry.count += 1;
      entry.totalMg += doseMg;
      map.set(key, entry);
    });
    return map;
  }, [injectionsClean, protocolLookup, visibleProtocols]);

  const monthStats = useMemo(() => {
    let scheduledDays = 0;
    scheduleByDate.forEach((protocolIds, key) => {
      if (protocolIds.length === 0) return;
      const date = new Date(Number(key));
      if (date >= monthRange.start && date <= monthRange.end) {
        scheduledDays += 1;
      }
    });

    let loggedDays = 0;
    loggedSummary.forEach((_summary, key) => {
      const date = new Date(Number(key));
      if (date >= monthRange.start && date <= monthRange.end) {
        loggedDays += 1;
      }
    });

    return { scheduledDays, loggedDays };
  }, [loggedSummary, monthRange, scheduleByDate]);

  const logsByDate = useMemo(() => {
    const map = new Map<number, Injection[]>();
    injectionsClean.forEach((log) => {
      if (!protocolLookup.has(log.protocolId)) return;
      if (!visibleProtocols[log.protocolId]) return;
      const key = dateKey(log.date);
      const existing = map.get(key) ?? [];
      existing.push(log);
      map.set(key, existing);
    });
    return map;
  }, [injectionsClean, protocolLookup, visibleProtocols]);

  const selectedKey = dateKey(selectedDate);
  const selectedLogs = logsByDate.get(selectedKey) ?? [];
  const selectedSummary = loggedSummary.get(selectedKey);

  const selectedLayerProtocols = scheduleByDate.get(selectedKey) ?? [];
  const selectedScheduledProtocols = selectedLayerProtocols.filter(
    (protocolId) => !selectedLogs.some((log) => log.protocolId === protocolId),
  );
  const isSelectedPast = selectedDate < today;

  return {
    protocolsClean,
    trashedProtocols,
    injectionsClean,
    trashedInjections,
    visibleProtocols,
    orderedProtocols,
    protocolLookup,
    activeProtocol,
    monthRange,
    protocolDoseMap,
    lastLogByProtocol,
    activeLastLog,
    nextInjectionDate,
    nextInjectionWithinRange,
    daysRemaining,
    mgPerInjection,
    mgPerWeek,
    monthGrid,
    rangeStart,
    rangeEnd,
    scheduleByDate,
    loggedSummary,
    monthStats,
    logsByDate,
    selectedKey,
    selectedLogs,
    selectedSummary,
    selectedLayerProtocols,
    selectedScheduledProtocols,
    isSelectedPast,
  };
}
