import type { ReactNode } from "react";

import { SkipLink } from "@/components/ui/SkipLink";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen app-shell text-foreground flex flex-col relative">
      <div className="aurora-background" />
      <SkipLink />
      {children}
    </div>
  );
}
