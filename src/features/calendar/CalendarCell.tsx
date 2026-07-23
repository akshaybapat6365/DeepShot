import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

import type { Injection } from "@/hooks/useInjections";
import type { Protocol } from "@/hooks/useProtocols";
import { formatDate, formatNumber } from "@/lib/format";
import { dateKey, isSameDay } from "@/lib/schedule";
import { getProtocolTheme } from "@/lib/protocolThemes";

type CalendarCellProps = {
  date: Date;
  isCurrentMonth: boolean;
  index: number;
  today: Date;
  selectedDate: Date;
  activeProtocol: Protocol | null;
  protocolLookup: Map<string, Protocol>;
  orderedProtocols: Protocol[];
  scheduleByDate: Map<number, string[]>;
  logsByDate: Map<number, Injection[]>;
  loggedSummary: Map<number, { count: number; totalMg: number }>;
  protocolDoseMap: Map<string, number>;
  focusActiveEnabled: boolean;
  getProtocolOpacity: (protocolId: string) => number;
  onSelectDate: (date: Date) => void;
};

export function CalendarCell({
  date,
  isCurrentMonth,
  index,
  today,
  selectedDate,
  activeProtocol,
  protocolLookup,
  orderedProtocols,
  scheduleByDate,
  logsByDate,
  loggedSummary,
  protocolDoseMap,
  focusActiveEnabled,
  getProtocolOpacity,
  onSelectDate,
}: CalendarCellProps) {
  const key = dateKey(date);
  const dayLogs = logsByDate.get(key) ?? [];
  const scheduledProtocols = scheduleByDate.get(key) ?? [];
  const logProtocolIds = Array.from(
    new Set(dayLogs.map((log) => log.protocolId)),
  );
  const layerIds = orderedProtocols
    .filter(
      (protocol) =>
        scheduledProtocols.includes(protocol.id) ||
        logProtocolIds.includes(protocol.id),
    )
    .map((protocol) => protocol.id);
  const hasLogs = dayLogs.length > 0;
  const isScheduled = scheduledProtocols.length > 0;
  const hasActiveLayer = activeProtocol
    ? layerIds.includes(activeProtocol.id)
    : false;
  const isToday = isSameDay(date, new Date());
  const isSelected = isSameDay(date, selectedDate);
  const isPast = date < today;
  const focusInactive = focusActiveEnabled && !hasActiveLayer;
  const focusTone = focusInactive && !isSelected ? "opacity-55" : "";
  const primaryProtocolId =
    activeProtocol && layerIds.includes(activeProtocol.id)
      ? activeProtocol.id
      : layerIds[0];
  const primaryTheme = getProtocolTheme(
    primaryProtocolId ? protocolLookup.get(primaryProtocolId)?.themeKey : null,
  );
  const primaryIsActive =
    !!activeProtocol && primaryProtocolId === activeProtocol.id;
  const orderedLayerIds = primaryProtocolId
    ? [primaryProtocolId, ...layerIds.filter((id) => id !== primaryProtocolId)]
    : layerIds;
  const summary = loggedSummary.get(key);
  const doseLabel = summary
    ? `${formatNumber(summary.totalMg)} mg`
    : primaryProtocolId
      ? `${formatNumber(protocolDoseMap.get(primaryProtocolId) ?? 0)} mg`
      : null;
  const statusLabel = hasLogs
    ? layerIds.length > 1
      ? `${layerIds.length} layers`
      : "Logged"
    : isScheduled
      ? isPast
        ? "Past"
        : layerIds.length > 1
          ? `${layerIds.length} layers`
          : "Scheduled"
      : "";
  const statusTone = hasLogs
    ? "border-cyan-400/40 bg-cyan-500/15 text-cyan-100"
    : statusLabel === "Past"
      ? primaryTheme.chip // Full opacity, same as active
      : primaryIsActive
        ? primaryTheme.chip
        : focusInactive
          ? "border-white/10 bg-white/5 text-white/50"
          : "border-white/10 bg-white/5 text-white/70";

  return (
    <motion.button
      key={key}
      type="button"
      onClick={() => onSelectDate(date)}
      title={
        layerIds
          .map((id) => protocolLookup.get(id)?.name)
          .filter(Boolean)
          .join(" • ") || undefined
      }
      aria-label={`${formatDate(date)}. ${statusLabel || "No injection scheduled"}${doseLabel ? `. Dose: ${doseLabel}` : ""}`}
      aria-pressed={isSelected}
      aria-current={isToday ? "date" : undefined}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.01 }}
      whileHover={{
        scale: 1.03,
        transition: { duration: 0.15, ease: "easeOut" },
      }}
      whileTap={{ scale: 0.97 }}
      className={`group relative flex flex-col p-2 text-left overflow-hidden calendar-day-epic ${focusTone} ${isCurrentMonth ? "" : "text-white/20 opacity-60"} ${hasActiveLayer ? `calendar-day-active ${primaryTheme.ring}` : ""} ${isSelected ? `ring-2 ${primaryTheme.ring} z-10 shadow-lg` : ""} ${isToday ? "bg-gradient-to-b from-amber-500/20 to-transparent border-amber-500/30" : ""}`}
    >
      {hasActiveLayer && (
        <span
          className={`absolute left-0 top-0 h-full ${primaryTheme.accent} opacity-80 ${primaryIsActive ? "w-1.5" : "w-1"}`}
        />
      )}
      <div className="flex items-start justify-between gap-1">
        <motion.div
          whileHover={{ scale: 1.1 }}
          className={`text-sm font-bold ${isCurrentMonth ? "text-white" : "text-white/30"} ${isToday ? "text-amber-400" : ""} ${hasActiveLayer ? "group-hover:text-white" : ""}`}
        >
          {date.getDate()}
        </motion.div>
        {isToday && (
          <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-[9px] font-bold uppercase tracking-wider text-amber-300">
            Today
          </span>
        )}
        {!isToday && statusLabel && (
          <span
            className={`px-1.5 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-wide ${statusTone}`}
          >
            {statusLabel}
          </span>
        )}
      </div>
      <div className="flex-1 flex flex-col justify-center gap-1 min-h-0 w-full py-1">
        {doseLabel && (
          <motion.p
            initial={{ opacity: 0, x: -5 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2, delay: 0.1 }}
            className={`text-lg font-bold tracking-tight leading-tight ${primaryIsActive ? "text-white" : "text-white/95"} drop-shadow-sm`}
          >
            {doseLabel}
          </motion.p>
        )}
        {primaryProtocolId && protocolLookup.get(primaryProtocolId)?.name && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2, delay: 0.15 }}
            className={`text-[10px] uppercase tracking-widest font-semibold ${primaryTheme.accentText} truncate w-full`}
          >
            {protocolLookup.get(primaryProtocolId)?.name}
          </motion.p>
        )}
      </div>
      <div className="mt-auto w-full pt-2">
        {layerIds.length > 0 && (
          <div className="flex items-center gap-1 w-full">
            {orderedLayerIds.slice(0, 4).map((id, idx) => {
              const theme = getProtocolTheme(protocolLookup.get(id)?.themeKey);
              const opacity = getProtocolOpacity(id);
              const isFirst = idx === 0;
              return (
                <motion.span
                  key={`${key}-${id}`}
                  initial={{ scaleX: 0, opacity: 0 }}
                  animate={{
                    scaleX: 1,
                    opacity: opacity,
                  }}
                  transition={{
                    duration: 0.4,
                    delay: idx * 0.08,
                    ease: [0.4, 0, 0.2, 1],
                  }}
                  className={`flex-1 h-3 rounded-lg shot-indicator ${isFirst ? "ring-2 ring-white/40" : ""}`}
                  style={{
                    background: `linear-gradient(135deg, ${theme.accentHex} 0%, ${theme.accentHex}dd 100%)`,
                    boxShadow: `0 4px 15px ${theme.accentHex}60, 0 0 20px ${theme.accentHex}40`,
                  }}
                />
              );
            })}
            {layerIds.length > 4 && (
              <span className="text-[8px] font-medium text-white/60 ml-0.5 bg-black/40 px-1 rounded">
                +{layerIds.length - 4}
              </span>
            )}
          </div>
        )}
      </div>
      {hasLogs && (
        <div className="absolute top-1/2 right-1 -translate-y-1/2">
          <CheckCircle2 className="size-3.5 text-emerald-400 drop-shadow-[0_0_4px_rgba(52,211,153,0.6)]" />
        </div>
      )}
    </motion.button>
  );
}
