import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";

import { Toaster } from "@/components/ui/sonner";
import { ErrorBoundary } from "@/app/ErrorBoundary";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        {children}
        <Toaster />
      </MotionConfig>
    </ErrorBoundary>
  );
}
