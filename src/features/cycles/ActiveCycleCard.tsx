import { motion } from "framer-motion";
import { Repeat } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Injection } from "@/hooks/useInjections";
import type { Protocol } from "@/hooks/useProtocols";
import { formatDate, formatNumber } from "@/lib/format";
import type { ProtocolTheme } from "@/lib/protocolThemes";
import { MetricCard } from "@/features/stats/MetricCard";

type ActiveCycleCardProps = {
  activeProtocol: Protocol;
  activeTheme: ProtocolTheme;
  activeLastLog: Injection | null | undefined;
  nextInjectionDate: Date | null;
  nextInjectionWithinRange: boolean;
  daysRemaining: number | null;
  mgPerInjection: number | null;
  mgPerWeek: number | null;
  onOpenNewCycle: () => void;
};

export function ActiveCycleCard({
  activeProtocol,
  activeTheme,
  activeLastLog,
  nextInjectionDate,
  nextInjectionWithinRange,
  daysRemaining,
  mgPerInjection,
  mgPerWeek,
  onOpenNewCycle,
}: ActiveCycleCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="card-soft p-4 hover-lift"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-white/70">
            Active cycle
          </p>
          <p className="text-2xl font-semibold text-white font-display tracking-[0.08em] uppercase">
            {activeProtocol.name}
          </p>
          <p className="text-xs text-white/70 flex items-center gap-2">
            <span className={`size-2 rounded-full ${activeTheme.accent}`} />E
            {activeProtocol.intervalDays}D
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="border-white/15 text-white/70 hover:text-white"
          onClick={onOpenNewCycle}
        >
          <Repeat className="size-4 mr-2" />
          New
        </Button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <MetricCard
          label="Last shot"
          value={activeLastLog ? formatDate(activeLastLog.date) : "--"}
          subtext={
            activeLastLog
              ? `${formatNumber(activeLastLog.doseMg)} mg`
              : "No logs yet"
          }
          delay={0.2}
        />
        <MetricCard
          label="Next shot"
          value={
            nextInjectionDate && nextInjectionWithinRange
              ? formatDate(nextInjectionDate)
              : "--"
          }
          subtext={
            daysRemaining !== null && nextInjectionWithinRange
              ? `${daysRemaining} days`
              : "Set end date"
          }
          delay={0.3}
        />
        <MetricCard
          label="Per injection"
          value={mgPerInjection ? `${formatNumber(mgPerInjection)} mg` : "--"}
          subtext="Dose × concentration"
          delay={0.4}
        />
        <MetricCard
          label="Weekly avg"
          value={mgPerWeek ? `${formatNumber(mgPerWeek)} mg` : "--"}
          subtext="Based on interval"
          delay={0.5}
        />
      </div>
    </motion.div>
  );
}
