import { Undo2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Injection } from "@/hooks/useInjections";
import type { Protocol } from "@/hooks/useProtocols";
import { formatDate, formatNumber } from "@/lib/format";

type TrashListProps = {
  trashedProtocols: Protocol[];
  trashedInjections: Injection[];
  onRestoreProtocol: (protocol: Protocol) => void;
  onRestoreInjection: (injection: Injection) => void;
};

export function TrashList({
  trashedProtocols,
  trashedInjections,
  onRestoreProtocol,
  onRestoreInjection,
}: TrashListProps) {
  if (trashedProtocols.length === 0 && trashedInjections.length === 0) {
    return null;
  }
  return (
    <div className="mt-5 rounded-2xl border border-dashed border-white/10 bg-black/20 p-4">
      <p className="text-xs uppercase tracking-[0.3em] text-white/70">Trash</p>
      <div className="mt-3 space-y-3">
        {trashedProtocols.map((protocol) => (
          <div
            key={protocol.id}
            className="flex items-center justify-between text-sm"
          >
            <span className="text-white/70">{protocol.name}</span>
            <Button
              variant="ghost"
              size="sm"
              className="text-white/70 hover:text-white"
              onClick={() => onRestoreProtocol(protocol)}
            >
              <Undo2 className="size-4 mr-2" />
              Restore
            </Button>
          </div>
        ))}
        {trashedInjections.slice(0, 4).map((injection) => (
          <div
            key={injection.id}
            className="flex items-center justify-between text-sm"
          >
            <span className="text-white/70">
              {formatDate(injection.date)} · {formatNumber(injection.doseMg)} mg
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="text-white/70 hover:text-white"
              onClick={() => onRestoreInjection(injection)}
            >
              <Undo2 className="size-4 mr-2" />
              Restore
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
