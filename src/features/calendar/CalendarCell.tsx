import { CheckCircle2 } from "lucide-react";

import type { Injection } from "@/hooks/useInjections";
import type { Protocol } from "@/hooks/useProtocols";
import { formatDate, formatNumber } from "@/lib/format";
import { dateKey, isSameDay } from "@/lib/schedule";
import { getProtocolTheme } from "@/lib/protocolThemes";

type CalendarCellProps = {
  date: Date;
  isCurrentMonth: boolean;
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
    <button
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
      className={`group relative flex flex-col p-2 text-left overflow-hidden calendar-day-epic ${focusTone} ${isCurrentMonth ? "" : "text-white/20 opacity-60"} ${hasActiveLayer ? `calendar-day-active ${primaryTheme.ring}` : ""} ${isSelected ? `ring-2 ${primaryTheme.ring} z-10 shadow-lg` : ""} ${isToday ? "bg-gradient-to-b from-primary/20 to-transparent border-primary/30" : ""}`}
    >
      {hasActiveLayer && (
        <span
          className={`absolute left-0 top-0 h-full ${primaryTheme.accent} opacity-80 ${primaryIsActive ? "w-1.5" : "w-1"}`}
        />
      )}
      <div className="flex items-start justify-between gap-1">
        <div
          className={`text-sm font-bold ${isCurrentMonth ? "text-white" : "text-white/30"} ${isToday ? "text-primary" : ""} ${hasActiveLayer ? "group-hover:text-white" : ""}`}
        >
          {date.getDate()}
        </div>
        {isToday && (
          <span className="px-1.5 py-0.5 rounded-full bg-primary/20 border border-primary/30 text-[9px] font-bold uppercase tracking-wider text-[#FDBA74]">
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
          <p
            className={`text-lg font-bold tracking-tight leading-tight ${primaryIsActive ? "text-white" : "text-white/95"} drop-shadow-sm`}
          >
            {doseLabel}
          </p>
        )}
        {primaryProtocolId && protocolLookup.get(primaryProtocolId)?.name && (
          <p
            className={`text-[10px] uppercase tracking-widest font-semibold ${primaryTheme.accentText} truncate w-full`}
          >
            {protocolLookup.get(primaryProtocolId)?.name}
          </p>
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
                <span
                  key={`${key}-${id}`}
                  className={`flex-1 h-3 rounded-lg shot-indicator ${isFirst ? "ring-2 ring-white/40" : ""}`}
                  style={{
                    opacity,
                    background: `linear-gradient(135deg, ${theme.accentHex} 0%, ${theme.accentHex}dd 100%)`,
                    boxShadow: `0 2px 10px ${theme.accentHex}40`,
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
          <CheckCircle2 className="size-3.5 text-secondary drop-shadow-[0_0_4px_rgba(34,211,238,0.5)]" />
        </div>
      )}
    </button>
  );
}
