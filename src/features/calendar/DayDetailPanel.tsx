import { motion } from "framer-motion";
import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Injection } from "@/hooks/useInjections";
import type { Protocol } from "@/hooks/useProtocols";
import { formatDate, formatNumber } from "@/lib/format";
import { getProtocolTheme } from "@/lib/protocolThemes";

type DayDetailPanelProps = {
  selectedDate: Date;
  selectedKey: number;
  selectedStatus: string;
  selectedDose: string;
  selectedScheduledProtocols: string[];
  selectedLogs: Injection[];
  isSelectedPast: boolean;
  protocolLookup: Map<string, Protocol>;
  onEditLog: (injection: Injection) => void;
  onTrashLog: (injection: Injection) => void;
};

export function DayDetailPanel({
  selectedDate,
  selectedKey,
  selectedStatus,
  selectedDose,
  selectedScheduledProtocols,
  selectedLogs,
  isSelectedPast,
  protocolLookup,
  onEditLog,
  onTrashLog,
}: DayDetailPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.8 }}
      className="card-soft p-4 hover-lift"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-white/70">
            Selected day
          </p>
          <p className="text-xl font-semibold text-white font-display">
            {formatDate(selectedDate)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/70">
            Status
          </p>
          <p className="text-sm font-semibold text-white">{selectedStatus}</p>
          <p className="text-xs text-white/70">{selectedDose}</p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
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
                  className="rounded-2xl border border-white/10 bg-black/30 p-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-white">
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
                      className={`rounded-full border px-2 py-1 text-[10px] uppercase tracking-widest ${theme.chip}`}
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
                  className="rounded-2xl border border-white/10 bg-black/30 p-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {protocol?.name ?? "Cycle"}
                      </p>
                      <p className="text-xs text-white/70">
                        {formatNumber(log.doseMg)} mg · {log.doseMl} mL
                      </p>
                    </div>
                    <span
                      className={`rounded-full border px-2 py-1 text-[10px] uppercase tracking-widest ${theme.chip}`}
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
      </div>
    </motion.div>
  );
}
