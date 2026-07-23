import { Drawer } from "vaul";
import { Pencil, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Injection } from "@/hooks/useInjections";
import type { Protocol } from "@/hooks/useProtocols";
import { formatDate, formatNumber } from "@/lib/format";
import { getProtocolTheme } from "@/lib/protocolThemes";

type DayDetailSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDate: Date;
  selectedKey: number;
  selectedStatus: string;
  selectedDose: string;
  selectedScheduledProtocols: string[];
  selectedLogs: Injection[];
  isSelectedPast: boolean;
  protocolLookup: Map<string, Protocol>;
  canLog: boolean;
  onEditLog: (injection: Injection) => void;
  onTrashLog: (injection: Injection) => void;
  onLogForDay: () => void;
};

/** Mobile bottom sheet with the selected day's schedule and logs. */
export function DayDetailSheet({
  open,
  onOpenChange,
  selectedDate,
  selectedKey,
  selectedStatus,
  selectedDose,
  selectedScheduledProtocols,
  selectedLogs,
  isSelectedPast,
  protocolLookup,
  canLog,
  onEditLog,
  onTrashLog,
  onLogForDay,
}: DayDetailSheetProps) {
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
        <Drawer.Content
          aria-label={`Details for ${formatDate(selectedDate)}`}
          className="fixed bottom-0 left-0 right-0 z-50 max-h-[85dvh] flex flex-col rounded-t-[24px] bg-[hsl(var(--card))] border-t border-white/10 outline-none"
        >
          <Drawer.Title className="sr-only">
            Details for {formatDate(selectedDate)}
          </Drawer.Title>
          <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-white/20" />

          <div className="flex-1 overflow-y-auto overscroll-contain p-5 pb-safe">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-white/70">
                  Selected day
                </p>
                <p className="text-2xl font-semibold text-white font-display">
                  {formatDate(selectedDate)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-[0.2em] text-white/70">
                  Status
                </p>
                <p className="text-sm font-semibold text-white">
                  {selectedStatus}
                </p>
                <p className="text-xs text-white/70">{selectedDose}</p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {selectedScheduledProtocols.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[10px] uppercase tracking-[0.3em] text-white/70">
                    Scheduled
                  </p>
                  {selectedScheduledProtocols.map((protocolId) => {
                    const protocol = protocolLookup.get(protocolId);
                    if (!protocol) return null;
                    const theme = getProtocolTheme(protocol.themeKey);
                    return (
                      <div
                        key={`${selectedKey}-${protocolId}`}
                        className="rounded-2xl border border-white/10 bg-black/30 p-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-white truncate">
                              {protocol.name}
                            </p>
                            <p className="text-xs text-white/70">
                              {formatNumber(
                                protocol.doseMl * protocol.concentrationMgPerMl,
                              )}{" "}
                              mg · {protocol.doseMl} mL
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full border px-2 py-1 text-[10px] uppercase tracking-widest ${theme.chip}`}
                          >
                            {isSelectedPast ? "Past" : "Scheduled"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-[0.3em] text-white/70">
                  Logged
                </p>
                {selectedLogs.length === 0 ? (
                  <p className="text-sm text-white/70">No injections logged.</p>
                ) : (
                  selectedLogs.map((log) => {
                    const protocol = protocolLookup.get(log.protocolId);
                    const theme = getProtocolTheme(protocol?.themeKey);
                    return (
                      <div
                        key={log.id}
                        className="rounded-2xl border border-white/10 bg-black/30 p-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-white truncate">
                              {protocol?.name ?? "Cycle"}
                            </p>
                            <p className="text-xs text-white/70">
                              {formatNumber(log.doseMg)} mg · {log.doseMl} mL
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full border px-2 py-1 text-[10px] uppercase tracking-widest ${theme.chip}`}
                          >
                            Logged
                          </span>
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-white/10 text-white/70 hover:text-white"
                            onClick={() => onEditLog(log)}
                          >
                            <Pencil className="size-4 mr-2" />
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-white/70 hover:text-white"
                            onClick={() => onTrashLog(log)}
                          >
                            <Trash2 className="size-4 mr-2" />
                            Trash
                          </Button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <Button
                className="w-full gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-[var(--glow-primary)]"
                size="lg"
                disabled={!canLog}
                onClick={onLogForDay}
              >
                <Plus className="size-5" />
                Log injection for this day
              </Button>
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
