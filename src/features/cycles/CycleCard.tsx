import { motion } from "framer-motion";
import { CheckCircle2, Eye, EyeOff, Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Protocol } from "@/hooks/useProtocols";
import { formatDate, formatNumber } from "@/lib/format";
import { getProtocolTheme } from "@/lib/protocolThemes";

type CycleCardProps = {
  protocol: Protocol;
  isVisible: boolean;
  isDimmed: boolean;
  opacity: number;
  onToggleVisibility: (protocolId: string) => void;
  onOpacityChange: (protocolId: string, opacity: number) => void;
  onEdit: (protocol: Protocol) => void;
  onTrash: (protocol: Protocol) => void;
  onSetActive: (protocol: Protocol) => void;
};

export function CycleCard({
  protocol,
  isVisible,
  isDimmed,
  opacity,
  onToggleVisibility,
  onOpacityChange,
  onEdit,
  onTrash,
  onSetActive,
}: CycleCardProps) {
  const theme = getProtocolTheme(protocol.themeKey);
  const isActive = protocol.isActive;
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className={`relative rounded-xl border px-3 py-2.5 pl-5 transition-all duration-200 ${
        isActive
          ? `border-white/25 bg-gradient-to-br from-white/[0.12] to-black/60 ${theme.glow}`
          : "border-white/[0.06] bg-gradient-to-br from-white/[0.04] to-black/40"
      } ${isDimmed ? "opacity-40 hover:opacity-80" : "opacity-80 hover:opacity-100"}`}
    >
      <span
        className={`absolute left-2 top-3 bottom-3 rounded-full ${theme.accent} ${isVisible ? "" : "opacity-30"} ${isActive ? "w-1.5" : "w-1"}`}
      />
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => onToggleVisibility(protocol.id)}
          className="flex min-w-0 items-center gap-3 text-left"
        >
          <span
            className={`size-3 rounded-full shrink-0 ${theme.accent} ${isVisible ? "" : "opacity-30"}`}
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white font-display tracking-[0.08em] uppercase truncate">
              {protocol.name}
            </p>
            <p className="text-xs text-white/70 truncate">
              {formatDate(protocol.startDate)} →{" "}
              {protocol.endDate ? formatDate(protocol.endDate) : "Open"}
            </p>
            <p className="text-xs text-white/70">
              {formatNumber(protocol.doseMl * protocol.concentrationMgPerMl)}{" "}
              mg · {protocol.doseMl} mL
            </p>
          </div>
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full border px-2 py-1 text-[10px] uppercase tracking-widest shrink-0 ${theme.chip}`}
          >
            E{protocol.intervalDays}D
          </span>
          {isActive && (
            <span className="rounded-full border border-white/10 bg-white/10 px-2 py-1 text-[10px] uppercase tracking-widest text-white/70 shrink-0">
              Active
            </span>
          )}
          {!isActive && (
            <Button
              variant="outline"
              size="sm"
              className="border-white/15 text-white/70 hover:text-white h-7 text-xs"
              onClick={() => onSetActive(protocol)}
            >
              <CheckCircle2 className="size-3 mr-1" />
              Set active
            </Button>
          )}
          <div className="flex items-center gap-1 ml-auto">
            <Button
              variant="ghost"
              size="icon"
              className="text-white/70 hover:text-white size-11 md:size-8"
              onClick={() => onToggleVisibility(protocol.id)}
              aria-label={isVisible ? "Hide cycle" : "Show cycle"}
            >
              {isVisible ? (
                <Eye className="size-4" />
              ) : (
                <EyeOff className="size-4" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-white/70 hover:text-white size-11 md:size-8"
              onClick={() => onEdit(protocol)}
              aria-label="Edit cycle"
            >
              <Pencil className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-white/70 hover:text-white size-11 md:size-8"
              onClick={() => onTrash(protocol)}
              aria-label="Trash cycle"
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        </div>
        <div className="flex items-center gap-2 pt-2 border-t border-white/[0.04]">
          <span className="text-[10px] text-white/40 uppercase tracking-wider">
            Opacity
          </span>
          <input
            type="range"
            min="0.1"
            max="1"
            step="0.1"
            value={opacity}
            onChange={(e) =>
              onOpacityChange(protocol.id, parseFloat(e.target.value))
            }
            aria-label={`${protocol.name} layer opacity`}
            className="opacity-slider flex-1 cursor-pointer accent-primary"
          />
          <span className="text-[10px] text-white/50 w-8 text-right">
            {Math.round(opacity * 100)}%
          </span>
        </div>
      </div>
    </motion.div>
  );
}
