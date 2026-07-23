import { Layers, LogIn, LogOut, Plus, Repeat, Settings } from "lucide-react";
import type { User } from "firebase/auth";

import { Button } from "@/components/ui/button";

type HeaderProps = {
  user: User | null;
  canLog: boolean;
  onLogInjection: () => void;
  onOpenCycleList: () => void;
  onOpenNewCycle: () => void;
  onOpenSettings: () => void;
  onLogin: () => void;
  onLogout: () => void;
};

export function Header({
  user,
  canLog,
  onLogInjection,
  onOpenCycleList,
  onOpenNewCycle,
  onOpenSettings,
  onLogin,
  onLogout,
}: HeaderProps) {
  return (
    <header className="shrink-0 border-b border-white/10 bg-[#07090d]/95 backdrop-blur-md sticky top-0 z-20 shadow-[0_10px_30px_rgba(0,0,0,0.45)]">
      <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="size-12 rounded-2xl border border-white/10 bg-black/60 grid place-items-center shadow-[0_18px_40px_rgba(255,120,40,0.35)]">
              <img src="/deepshot-icon.svg" alt="DeepShot" className="size-9" />
            </div>
            <div className="leading-none">
              <p className="text-3xl font-semibold text-white tracking-[0.12em] font-display uppercase">
                DeepShot
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.5em] text-white/70">
                Cycle Control
              </p>
            </div>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2">
          {user ? (
            <>
              <div>
                <Button
                  className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-[var(--glow-primary)]"
                  onClick={onLogInjection}
                  disabled={!canLog}
                >
                  <Plus className="size-4" />
                  <span>Log injection</span>
                </Button>
              </div>
              <div>
                <Button
                  variant="outline"
                  className="border-blue-400/40 text-blue-100 hover:border-blue-300/70 hover:text-white"
                  onClick={onOpenCycleList}
                >
                  <Layers className="size-4 mr-2" />
                  <span>Cycles</span>
                </Button>
              </div>
              <div>
                <Button
                  variant="outline"
                  className="border-blue-400/30 text-blue-100 hover:border-blue-300/70 hover:text-white"
                  onClick={onOpenNewCycle}
                >
                  <Repeat className="size-4 mr-2" />
                  New cycle
                </Button>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="text-white/70 hover:text-white"
                onClick={onOpenSettings}
                aria-label="Settings"
              >
                <Settings className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-white/70 hover:text-white"
                onClick={onLogout}
                aria-label="Sign out"
              >
                <LogOut className="size-4" />
              </Button>
            </>
          ) : (
            <div>
              <Button
                className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-[var(--glow-primary)]"
                onClick={onLogin}
              >
                <LogIn className="size-4" />
                Sign In
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
