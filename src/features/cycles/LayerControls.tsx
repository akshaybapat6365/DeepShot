import { motion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Injection } from "@/hooks/useInjections";
import type { Protocol } from "@/hooks/useProtocols";
import { CycleCard } from "@/features/cycles/CycleCard";
import { TrashList } from "@/features/cycles/TrashList";

type LayerControlsProps = {
  orderedProtocols: Protocol[];
  visibleProtocols: Record<string, boolean>;
  focusActiveEnabled: boolean;
  hasActiveProtocol: boolean;
  showTrash: boolean;
  trashedProtocols: Protocol[];
  trashedInjections: Injection[];
  getProtocolOpacity: (protocolId: string) => number;
  onToggleFocus: () => void;
  onToggleTrash: () => void;
  onToggleVisibility: (protocolId: string) => void;
  onOpacityChange: (protocolId: string, opacity: number) => void;
  onEditCycle: (protocol: Protocol) => void;
  onTrashProtocol: (protocol: Protocol) => void;
  onSetActiveCycle: (protocol: Protocol) => void;
  onRestoreProtocol: (protocol: Protocol) => void;
  onRestoreInjection: (injection: Injection) => void;
};

export function LayerControls({
  orderedProtocols,
  visibleProtocols,
  focusActiveEnabled,
  hasActiveProtocol,
  showTrash,
  trashedProtocols,
  trashedInjections,
  getProtocolOpacity,
  onToggleFocus,
  onToggleTrash,
  onToggleVisibility,
  onOpacityChange,
  onEditCycle,
  onTrashProtocol,
  onSetActiveCycle,
  onRestoreProtocol,
  onRestoreInjection,
}: LayerControlsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.7 }}
      className="card-soft p-4 min-h-[200px] hover-lift"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-white/70">
            Cycles
          </p>
          <p className="text-lg font-semibold text-white font-display tracking-[0.08em] uppercase">
            Layer control
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className={`border-white/15 text-white/70 hover:text-white ${focusActiveEnabled ? "bg-white/10 text-white" : ""}`}
            onClick={onToggleFocus}
            disabled={!hasActiveProtocol}
          >
            {focusActiveEnabled ? (
              <Eye className="size-4 mr-2" />
            ) : (
              <EyeOff className="size-4 mr-2" />
            )}
            {focusActiveEnabled ? "Focus active" : "Show all"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="border-white/15 text-white/70 hover:text-white"
            onClick={onToggleTrash}
          >
            {showTrash ? "Hide trash" : "Show trash"}
          </Button>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {orderedProtocols.map((protocol) => (
          <CycleCard
            key={protocol.id}
            protocol={protocol}
            isVisible={visibleProtocols[protocol.id]}
            isDimmed={focusActiveEnabled && !protocol.isActive}
            opacity={getProtocolOpacity(protocol.id)}
            onToggleVisibility={onToggleVisibility}
            onOpacityChange={onOpacityChange}
            onEdit={onEditCycle}
            onTrash={onTrashProtocol}
            onSetActive={onSetActiveCycle}
          />
        ))}
      </div>

      {showTrash && (
        <TrashList
          trashedProtocols={trashedProtocols}
          trashedInjections={trashedInjections}
          onRestoreProtocol={onRestoreProtocol}
          onRestoreInjection={onRestoreInjection}
        />
      )}
    </motion.div>
  );
}
