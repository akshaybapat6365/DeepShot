import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, ChevronLeft, ChevronRight, Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Protocol } from "@/hooks/useProtocols";
import { formatMonth } from "@/lib/format";
import { getProtocolTheme, type ProtocolTheme } from "@/lib/protocolThemes";

type MonthHeaderProps = {
  viewDate: Date;
  monthDirection: number;
  monthStats: { scheduledDays: number; loggedDays: number };
  orderedProtocols: Protocol[];
  activeProtocol: Protocol | null;
  activeTheme: ProtocolTheme;
  visibleProtocols: Record<string, boolean>;
  focusActiveEnabled: boolean;
  onShiftMonth: (offset: number) => void;
  onJumpToday: () => void;
  onExport: () => void;
  onSetActiveCycle: (protocol: Protocol) => void;
};

export function MonthHeader({
  viewDate,
  monthDirection,
  monthStats,
  orderedProtocols,
  activeProtocol,
  activeTheme,
  visibleProtocols,
  focusActiveEnabled,
  onShiftMonth,
  onJumpToday,
  onExport,
  onSetActiveCycle,
}: MonthHeaderProps) {
  return (
    <div className="border-b border-white/8 px-3 py-2 md:px-4 bg-gradient-to-r from-white/[0.04] to-transparent">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="text-white/70 hover:text-white"
            onClick={() => onShiftMonth(-1)}
            aria-label="Previous month"
          >
            <ChevronLeft className="size-5" />
          </Button>
          <AnimatePresence mode="wait" initial={false} custom={monthDirection}>
            <motion.div
              key={viewDate.getMonth()}
              custom={monthDirection}
              initial={{
                opacity: 0,
                x: monthDirection > 0 ? 50 : -50,
              }}
              animate={{ opacity: 1, x: 0 }}
              exit={{
                opacity: 0,
                x: monthDirection > 0 ? -50 : 50,
              }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className="text-3xl md:text-4xl font-semibold tracking-[0.08em] uppercase text-white font-display"
            >
              {formatMonth(viewDate)}
            </motion.div>
          </AnimatePresence>
          <Button
            variant="ghost"
            size="icon"
            className="text-white/70 hover:text-white"
            onClick={() => onShiftMonth(1)}
            aria-label="Next month"
          >
            <ChevronRight className="size-5" />
          </Button>
          <Button
            variant="outline"
            className="border-white/15 text-white/70 hover:text-white"
            onClick={onJumpToday}
          >
            Today
          </Button>
          <Button
            variant="outline"
            className="hidden md:inline-flex border-white/15 text-white/70 hover:text-white"
            onClick={onExport}
            data-export-ignore="true"
          >
            <Download className="mr-2 size-4" />
            Export JPEG
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-widest text-white/70">
          <div className="flex items-center gap-2">
            <span className="text-white/90">{monthStats.scheduledDays}</span>
            Scheduled days
          </div>
          <div className="flex items-center gap-2">
            <span className="text-white/90">{monthStats.loggedDays}</span>
            Logged days
          </div>
          <div className="hidden sm:block h-4 w-px bg-white/10" />
          {activeProtocol && (
            <div className="flex items-center gap-2 text-white/90">
              <span className={`size-2.5 rounded-full ${activeTheme.accent}`} />
              Active cycle
            </div>
          )}
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-primary" />
            Scheduled
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-4 text-secondary" />
            Logged
          </div>
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-white/30" />
            Past
          </div>
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full border border-primary/70" />
            Today
          </div>
        </div>
      </div>
      {orderedProtocols.length > 0 && (
        <div className="mt-2 flex items-center gap-2 overflow-x-auto pb-2 text-[10px] uppercase tracking-[0.26em] text-white/70">
          {orderedProtocols.map((protocol) => {
            const theme = getProtocolTheme(protocol.themeKey);
            const isActive = activeProtocol?.id === protocol.id;
            const isVisible = visibleProtocols[protocol.id];
            const isDimmed = focusActiveEnabled && !isActive;
            return (
              <button
                key={protocol.id}
                type="button"
                onClick={() => {
                  if (!isActive) onSetActiveCycle(protocol);
                }}
                className={`flex items-center gap-2 rounded-full border px-3 py-1 transition ${
                  isActive
                    ? `border-white/30 bg-white/15 text-white ${theme.glow}`
                    : "border-white/10 bg-black/30 text-white/70 hover:text-white"
                } ${isVisible ? "" : "opacity-30"} ${isDimmed ? "opacity-40" : ""}`}
              >
                <span className={`size-2 rounded-full ${theme.accent}`} />
                <span className="truncate max-w-[140px] whitespace-nowrap">
                  {protocol.name}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
