import { lazy, Suspense } from "react";
import { motion } from "framer-motion";

import type { Injection } from "@/hooks/useInjections";
import { AdherenceRing } from "@/features/stats/AdherenceRing";

// Recharts is heavy and only used for this sparkline — load it lazily.
const DosageTrendChart = lazy(() =>
  import("@/features/stats/DosageTrendChart").then((m) => ({
    default: m.DosageTrendChart,
  })),
);

type StatsCardProps = {
  monthStats: { scheduledDays: number; loggedDays: number };
  injections: Injection[];
};

export function StatsCard({ monthStats, injections }: StatsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
      className="card-soft p-4 hover-lift"
    >
      <div className="flex items-center justify-center mb-3">
        <AdherenceRing
          scheduled={monthStats.scheduledDays}
          logged={monthStats.loggedDays}
        />
      </div>
      <Suspense fallback={<div className="h-[172px]" aria-hidden />}>
        <DosageTrendChart injections={injections} days={14} />
      </Suspense>
    </motion.div>
  );
}
