import { motion } from "framer-motion";
import { ArrowLeft, Download, LogOut } from "lucide-react";
import type { User } from "firebase/auth";

import { Button } from "@/components/ui/button";

type SettingsScreenProps = {
  user: User;
  onBack: () => void;
  onExportCalendar: () => void;
  onSignOut: () => void;
};

/**
 * Full-screen settings overlay. The calendar stays mounted underneath so
 * actions like JPEG export can still reach it.
 */
export function SettingsScreen({
  user,
  onBack,
  onExportCalendar,
  onSignOut,
}: SettingsScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-40 bg-background overflow-y-auto"
    >
      <div className="mx-auto max-w-2xl p-4 pb-28 md:p-6 pt-safe">
        <div className="flex items-center gap-3 py-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            aria-label="Back to calendar"
            className="text-white/70 hover:text-white"
          >
            <ArrowLeft className="size-5" />
          </Button>
          <h1 className="text-2xl font-semibold text-white font-display uppercase tracking-[0.08em]">
            Settings
          </h1>
        </div>

        <section className="card-soft p-5 mt-2">
          <p className="text-xs uppercase tracking-[0.3em] text-white/70 mb-4">
            Profile
          </p>
          <div className="flex items-center gap-4">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt=""
                referrerPolicy="no-referrer"
                className="size-14 rounded-full border border-white/10"
              />
            ) : (
              <div className="size-14 rounded-full bg-primary/20 border border-primary/30 grid place-items-center text-primary font-semibold text-xl">
                {(user.displayName ?? user.email ?? "?").charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-white font-semibold truncate">
                {user.displayName ?? "Signed in"}
              </p>
              <p className="text-sm text-white/60 truncate">{user.email}</p>
            </div>
          </div>
        </section>

        <section className="card-soft p-5 mt-4">
          <p className="text-xs uppercase tracking-[0.3em] text-white/70 mb-4">
            Data
          </p>
          <Button
            variant="outline"
            className="w-full justify-start gap-3 border-white/15 text-white/80 hover:text-white"
            onClick={onExportCalendar}
          >
            <Download className="size-4" />
            Export calendar as JPEG
          </Button>
        </section>

        <section className="card-soft p-5 mt-4">
          <p className="text-xs uppercase tracking-[0.3em] text-white/70 mb-4">
            Account
          </p>
          <Button
            variant="outline"
            className="w-full justify-start gap-3 border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={onSignOut}
          >
            <LogOut className="size-4" />
            Sign out
          </Button>
        </section>
      </div>
    </motion.div>
  );
}
