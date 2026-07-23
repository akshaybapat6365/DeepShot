import type { RefObject } from "react";

import type { Injection } from "@/hooks/useInjections";
import type { Protocol } from "@/hooks/useProtocols";
import type { ProtocolTheme } from "@/lib/protocolThemes";
import { CalendarCell } from "@/features/calendar/CalendarCell";
import { MonthHeader } from "@/features/calendar/MonthHeader";

type CalendarScreenProps = {
  calendarRef: RefObject<HTMLDivElement | null>;
  viewDate: Date;
  monthDirection: number;
  monthGrid: { date: Date; isCurrentMonth: boolean }[];
  monthStats: { scheduledDays: number; loggedDays: number };
  today: Date;
  selectedDate: Date;
  orderedProtocols: Protocol[];
  activeProtocol: Protocol | null;
  activeTheme: ProtocolTheme;
  visibleProtocols: Record<string, boolean>;
  protocolLookup: Map<string, Protocol>;
  scheduleByDate: Map<number, string[]>;
  logsByDate: Map<number, Injection[]>;
  loggedSummary: Map<number, { count: number; totalMg: number }>;
  protocolDoseMap: Map<string, number>;
  focusActiveEnabled: boolean;
  getProtocolOpacity: (protocolId: string) => number;
  onShiftMonth: (offset: number) => void;
  onJumpToday: () => void;
  onExport: () => void;
  onSetActiveCycle: (protocol: Protocol) => void;
  onSelectDate: (date: Date) => void;
};

export function CalendarScreen({
  calendarRef,
  viewDate,
  monthDirection,
  monthGrid,
  monthStats,
  today,
  selectedDate,
  orderedProtocols,
  activeProtocol,
  activeTheme,
  visibleProtocols,
  protocolLookup,
  scheduleByDate,
  logsByDate,
  loggedSummary,
  protocolDoseMap,
  focusActiveEnabled,
  getProtocolOpacity,
  onShiftMonth,
  onJumpToday,
  onExport,
  onSetActiveCycle,
  onSelectDate,
}: CalendarScreenProps) {
  return (
    <section className="order-1 lg:order-2 h-[calc(100vh-120px)] flex flex-col rounded-3xl glass-panel">
      <MonthHeader
        viewDate={viewDate}
        monthDirection={monthDirection}
        monthStats={monthStats}
        orderedProtocols={orderedProtocols}
        activeProtocol={activeProtocol}
        activeTheme={activeTheme}
        visibleProtocols={visibleProtocols}
        focusActiveEnabled={focusActiveEnabled}
        onShiftMonth={onShiftMonth}
        onJumpToday={onJumpToday}
        onExport={onExport}
        onSetActiveCycle={onSetActiveCycle}
      />

      <div ref={calendarRef} className="flex-1 flex flex-col">
        <div className="grid grid-cols-7 border-b border-white/8 bg-white/[0.03]">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div
              key={day}
              className="py-2 text-center text-[11px] font-semibold uppercase tracking-[0.25em] text-white/50 font-display"
            >
              {day}
            </div>
          ))}
        </div>

        <div
          className="flex-1 grid grid-cols-7 grid-rows-6 h-full divide-x divide-y divide-white/10"
          style={{ minHeight: 0 }}
        >
          {monthGrid.map(({ date, isCurrentMonth }, index) => (
            <CalendarCell
              key={date.getTime()}
              date={date}
              isCurrentMonth={isCurrentMonth}
              index={index}
              today={today}
              selectedDate={selectedDate}
              activeProtocol={activeProtocol}
              protocolLookup={protocolLookup}
              orderedProtocols={orderedProtocols}
              scheduleByDate={scheduleByDate}
              logsByDate={logsByDate}
              loggedSummary={loggedSummary}
              protocolDoseMap={protocolDoseMap}
              focusActiveEnabled={focusActiveEnabled}
              getProtocolOpacity={getProtocolOpacity}
              onSelectDate={onSelectDate}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
