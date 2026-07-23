import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Download,
  FileJson,
  FileSpreadsheet,
  LogOut,
  RefreshCw,
  Trash2,
  Undo2,
} from "lucide-react";
import type { User } from "firebase/auth";

import { Button } from "@/components/ui/button";
import type { Injection } from "@/hooks/useInjections";
import type { Protocol } from "@/hooks/useProtocols";
import {
  buildExportJson,
  buildInjectionsCsv,
  buildProtocolsCsv,
  downloadFile,
} from "@/lib/export";
import { formatDate, formatExportDate, formatNumber } from "@/lib/format";
import { detectTimezone, type Settings } from "@/lib/settings";

type SettingsScreenProps = {
  user: User;
  settings: Settings;
  onUpdateSettings: (updater: (prev: Settings) => Settings) => void;
  protocols: Protocol[];
  injections: Injection[];
  activeProtocol: Protocol | null;
  cleanProtocols: Protocol[];
  trashedProtocols: Protocol[];
  trashedInjections: Injection[];
  onSetActiveCycle: (protocol: Protocol) => void;
  onRestoreProtocol: (protocol: Protocol) => void;
  onRestoreInjection: (injection: Injection) => void;
  onDeleteProtocolForever: (protocol: Protocol) => void;
  onDeleteInjectionForever: (injection: Injection) => void;
  onBack: () => void;
  onExportCalendar: () => void;
  onSignOut: () => void;
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card-soft p-5 mt-4">
      <p className="text-xs uppercase tracking-[0.3em] text-white/70 mb-4">
        {title}
      </p>
      {children}
    </section>
  );
}

function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex rounded-xl border border-white/10 bg-black/30 p-1"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          onClick={() => onChange(option.value)}
          className={`flex-1 h-9 rounded-lg text-sm font-medium transition-colors ${
            value === option.value
              ? "bg-primary text-primary-foreground"
              : "text-white/60 hover:text-white"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** Two-tap destructive button: first tap arms, second confirms. */
function ConfirmButton({
  label,
  confirmLabel,
  onConfirm,
  icon,
}: {
  label: string;
  confirmLabel: string;
  onConfirm: () => void;
  icon?: ReactNode;
}) {
  const [armed, setArmed] = useState(false);
  return (
    <Button
      variant="ghost"
      size="sm"
      className={
        armed
          ? "text-destructive hover:text-destructive bg-destructive/10"
          : "text-white/50 hover:text-destructive"
      }
      onBlur={() => setArmed(false)}
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
        } else {
          setArmed(true);
        }
      }}
    >
      {icon}
      {armed ? confirmLabel : label}
    </Button>
  );
}

/**
 * Full-screen settings overlay. The calendar stays mounted underneath so
 * actions like JPEG export can still reach it.
 */
export function SettingsScreen({
  user,
  settings,
  onUpdateSettings,
  protocols,
  injections,
  activeProtocol,
  cleanProtocols,
  trashedProtocols,
  trashedInjections,
  onSetActiveCycle,
  onRestoreProtocol,
  onRestoreInjection,
  onDeleteProtocolForever,
  onDeleteInjectionForever,
  onBack,
  onExportCalendar,
  onSignOut,
}: SettingsScreenProps) {
  const stamp = formatExportDate(new Date());
  const protocolNames = new Map(protocols.map((p) => [p.id, p.name]));
  const deviceTimezone = detectTimezone();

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

        <Section title="Profile">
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
                {(user.displayName ?? user.email ?? "?")
                  .charAt(0)
                  .toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-white font-semibold truncate">
                {user.displayName ?? "Signed in"}
              </p>
              <p className="text-sm text-white/60 truncate">{user.email}</p>
            </div>
          </div>
        </Section>

        <Section title="Preferences">
          <div className="space-y-5">
            <div>
              <label
                htmlFor="active-cycle"
                className="text-sm text-white/80 font-medium"
              >
                Active cycle
              </label>
              <p className="text-xs text-white/50 mb-2">
                Drives the schedule, metrics, and quick logging.
              </p>
              <select
                id="active-cycle"
                value={activeProtocol?.id ?? ""}
                onChange={(event) => {
                  const next = cleanProtocols.find(
                    (protocol) => protocol.id === event.target.value,
                  );
                  if (next) onSetActiveCycle(next);
                }}
                className="w-full h-11 rounded-xl border border-white/10 bg-black/30 px-3 text-sm text-white"
              >
                {!activeProtocol && <option value="">None</option>}
                {cleanProtocols.map((protocol) => (
                  <option key={protocol.id} value={protocol.id}>
                    {protocol.name} · E{protocol.intervalDays}D ·{" "}
                    {formatNumber(
                      protocol.doseMl * protocol.concentrationMgPerMl,
                    )}{" "}
                    mg
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className="text-sm text-white/80 font-medium">Timezone</p>
              <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/30 px-3 py-2.5">
                <span className="text-sm text-white/80 truncate">
                  {settings.timezone}
                </span>
                {settings.timezone !== deviceTimezone && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-secondary hover:text-secondary shrink-0"
                    onClick={() =>
                      onUpdateSettings((prev) => ({
                        ...prev,
                        timezone: deviceTimezone,
                      }))
                    }
                  >
                    <RefreshCw className="size-3.5 mr-1.5" />
                    Use {deviceTimezone}
                  </Button>
                )}
              </div>
            </div>

            <div>
              <p className="text-sm text-white/80 font-medium mb-2">
                Calendar density
              </p>
              <SegmentedControl
                label="Calendar density"
                value={settings.calendarDensity}
                options={[
                  { value: "comfortable", label: "Comfortable" },
                  { value: "compact", label: "Compact" },
                ]}
                onChange={(calendarDensity) =>
                  onUpdateSettings((prev) => ({ ...prev, calendarDensity }))
                }
              />
              <p className="text-xs text-white/50 mt-1.5">
                Compact keeps day cells minimal on every screen size.
              </p>
            </div>

            <div>
              <p className="text-sm text-white/80 font-medium mb-2">Motion</p>
              <SegmentedControl
                label="Motion"
                value={settings.motion}
                options={[
                  { value: "system", label: "Follow system" },
                  { value: "reduced", label: "Reduced" },
                ]}
                onChange={(motion) =>
                  onUpdateSettings((prev) => ({ ...prev, motion }))
                }
              />
            </div>
          </div>
        </Section>

        <Section title="Data">
          <div className="space-y-2.5">
            <Button
              variant="outline"
              className="w-full justify-start gap-3 border-white/15 text-white/80 hover:text-white"
              onClick={() =>
                downloadFile(
                  `deepshot-backup-${stamp}.json`,
                  buildExportJson(protocols, injections),
                  "application/json",
                )
              }
            >
              <FileJson className="size-4" />
              Export everything (JSON backup)
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start gap-3 border-white/15 text-white/80 hover:text-white"
              onClick={() => {
                downloadFile(
                  `deepshot-injections-${stamp}.csv`,
                  buildInjectionsCsv(injections, protocolNames),
                  "text/csv",
                );
                downloadFile(
                  `deepshot-cycles-${stamp}.csv`,
                  buildProtocolsCsv(protocols),
                  "text/csv",
                );
              }}
            >
              <FileSpreadsheet className="size-4" />
              Export CSV (injections + cycles)
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start gap-3 border-white/15 text-white/80 hover:text-white"
              onClick={onExportCalendar}
            >
              <Download className="size-4" />
              Export calendar as JPEG
            </Button>
          </div>
        </Section>

        <Section title="Trash">
          {trashedProtocols.length === 0 && trashedInjections.length === 0 ? (
            <p className="text-sm text-white/50">Trash is empty.</p>
          ) : (
            <div className="space-y-3">
              {trashedProtocols.map((protocol) => (
                <div
                  key={protocol.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/30 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm text-white/80 truncate">
                      {protocol.name}
                    </p>
                    <p className="text-xs text-white/50">
                      Cycle · deleting also removes its logs
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-white/70 hover:text-white"
                      onClick={() => onRestoreProtocol(protocol)}
                    >
                      <Undo2 className="size-4 mr-1.5" />
                      Restore
                    </Button>
                    <ConfirmButton
                      label="Delete"
                      confirmLabel="Really delete?"
                      icon={<Trash2 className="size-4 mr-1.5" />}
                      onConfirm={() => onDeleteProtocolForever(protocol)}
                    />
                  </div>
                </div>
              ))}
              {trashedInjections.map((injection) => (
                <div
                  key={injection.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/30 px-3 py-2"
                >
                  <p className="text-sm text-white/80">
                    {formatDate(injection.date)} ·{" "}
                    {formatNumber(injection.doseMg)} mg
                  </p>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-white/70 hover:text-white"
                      onClick={() => onRestoreInjection(injection)}
                    >
                      <Undo2 className="size-4 mr-1.5" />
                      Restore
                    </Button>
                    <ConfirmButton
                      label="Delete"
                      confirmLabel="Really delete?"
                      icon={<Trash2 className="size-4 mr-1.5" />}
                      onConfirm={() => onDeleteInjectionForever(injection)}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section title="Account">
          <Button
            variant="outline"
            className="w-full justify-start gap-3 border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={onSignOut}
          >
            <LogOut className="size-4" />
            Sign out
          </Button>
        </Section>

        <p className="mt-6 text-center text-xs text-white/40">
          DeepShot · data stays in your Google account's private Firestore
          space
        </p>
      </div>
    </motion.div>
  );
}
