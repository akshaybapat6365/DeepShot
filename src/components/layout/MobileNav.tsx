import { CalendarDays, Layers, Plus, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

type MobileNavProps = {
  onTodayClick: () => void;
  onLogClick: () => void;
  onCyclesClick: () => void;
  onSettingsClick: () => void;
  canLog: boolean;
};

export function MobileNav({
  onTodayClick,
  onLogClick,
  onCyclesClick,
  onSettingsClick,
  canLog,
}: MobileNavProps) {
  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden pb-safe"
    >
      <div className="mx-4 mb-3 rounded-2xl border border-white/10 bg-[hsl(var(--card))]/95 backdrop-blur-xl shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-around px-2 py-1.5">
          <NavItem icon={CalendarDays} label="Today" onClick={onTodayClick} />
          <NavItem icon={Layers} label="Cycles" onClick={onCyclesClick} />
          <button
            type="button"
            onClick={onLogClick}
            disabled={!canLog}
            aria-label="Log injection"
            className="-mt-7 grid place-items-center size-14 rounded-full bg-primary text-primary-foreground shadow-[var(--glow-primary)] disabled:opacity-40 active:scale-95 transition-transform"
          >
            <Plus className="size-6" />
          </button>
          <NavItem icon={Settings} label="Settings" onClick={onSettingsClick} />
        </div>
      </div>
    </nav>
  );
}

type NavItemProps = {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
  className?: string;
};

function NavItem({ icon: Icon, label, onClick, className }: NavItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex min-h-11 min-w-16 flex-col items-center justify-center gap-0.5 rounded-xl px-3 py-1.5 text-white/70 active:bg-white/10 transition-colors",
        className,
      )}
    >
      <Icon className="size-5" />
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
}
