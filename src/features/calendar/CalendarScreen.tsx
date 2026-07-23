import type { RefObject } from "react";
import { motion, type PanInfo } from "framer-motion";

import type { Injection } from "@/hooks/useInjections";
import type { Protocol } from "@/hooks/useProtocols";
import type { ProtocolTheme } from "@/lib/protocolThemes";
import { CalendarCell } from "@/features/calendar/CalendarCell";
import { MonthHeader } from "@/features/calendar/MonthHeader";

const SWIPE_DISTANCE = 56;
const SWIPE_VELOCITY = 500;

type CalendarScreenProps = {
  calendarRef: RefObject<HTMLDivElement | null>;
  viewDate: Date;
  monthDirection: number;
  compactCells: boolean;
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
  compactCells,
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
  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (
      info.offset.x < -SWIPE_DISTANCE ||
      info.velocity.x < -SWIPE_VELOCITY
    ) {
      onShiftMonth(1);
    } else if (
      info.offset.x > SWIPE_DISTANCE ||
      info.velocity.x > SWIPE_VELOCITY
    ) {
      onShiftMonth(-1);
    }
  };

  return (
    <section className="order-1 lg:order-2 lg:h-[calc(100vh-120px)] flex flex-col rounded-3xl glass-panel overflow-hidden">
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

      <div ref={calendarRef} className="lg:flex-1 flex flex-col lg:min-h-0">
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

        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.12}
          dragMomentum={false}
          onDragEnd={handleDragEnd}
          className="lg:flex-1 grid grid-cols-7 lg:grid-rows-6 lg:h-full divide-x divide-y divide-white/10 touch-pan-y"
          style={{ minHeight: 0 }}
        >
          {monthGrid.map(({ date, isCurrentMonth }) => (
            <CalendarCell
              key={date.getTime()}
              date={date}
              isCurrentMonth={isCurrentMonth}
              compact={compactCells}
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
        </motion.div>
      </div>
    </section>
  );
}
