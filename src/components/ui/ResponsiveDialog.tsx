import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Drawer } from "vaul";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";

type ResponsiveDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  /** Accessible name, required — rendered visually only by the caller. */
  ariaLabel: string;
  /** Classes for the desktop DialogContent (max-width etc.). */
  contentClassName?: string;
  /** Classes for the scrollable body on mobile. */
  sheetBodyClassName?: string;
};

/**
 * Below md: a vaul bottom sheet (thumb-reachable, safe-area padded).
 * md and up: the centered Radix dialog.
 * Children render identically in both — callers keep their own headers.
 */
export function ResponsiveDialog({
  open,
  onOpenChange,
  children,
  ariaLabel,
  contentClassName,
  sheetBodyClassName,
}: ResponsiveDialogProps) {
  const isMobile = useMediaQuery("(max-width: 767px)");

  if (isMobile) {
    return (
      <Drawer.Root open={open} onOpenChange={onOpenChange} repositionInputs={false}>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
          <Drawer.Content
            aria-label={ariaLabel}
            className="fixed bottom-0 left-0 right-0 z-50 max-h-[92dvh] flex flex-col rounded-t-[24px] bg-[hsl(var(--card))] border-t border-white/10 outline-none"
          >
            <Drawer.Title className="sr-only">{ariaLabel}</Drawer.Title>
            <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-white/20" />
            <div
              className={cn(
                "flex-1 overflow-y-auto overscroll-contain p-4 pb-safe",
                sheetBodyClassName,
              )}
            >
              <div className="pb-4">{children}</div>
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-label={ariaLabel} className={contentClassName}>
        <DialogTitle className="sr-only">{ariaLabel}</DialogTitle>
        {children}
      </DialogContent>
    </Dialog>
  );
}
