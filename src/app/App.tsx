import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useMemo } from "react";
import { MotionConfig } from "framer-motion";
import { toJpeg } from "html-to-image";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/AppShell";
import { Header } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";
import { DashboardSkeleton } from "@/components/ui/LoadingSkeleton";
import { CalendarScreen } from "@/features/calendar/CalendarScreen";
import { DayDetailPanel } from "@/features/calendar/DayDetailPanel";
import { DayDetailSheet } from "@/features/calendar/DayDetailSheet";
import { useCalendarData } from "@/features/calendar/useCalendarData";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { ActiveCycleCard } from "@/features/cycles/ActiveCycleCard";
import { CycleListDialog } from "@/features/cycles/CycleListDialog";
import { LayerControls } from "@/features/cycles/LayerControls";
import { NoCycleCard } from "@/features/cycles/NoCycleCard";
import { ProtocolDialog } from "@/features/cycles/ProtocolDialog";
import { LandingScreen } from "@/features/landing/LandingScreen";
import { LevelCurvePanel } from "@/features/levels/LevelCurvePanel";
import { InjectionDialog } from "@/features/log/InjectionDialog";
import { StatsCard } from "@/features/stats/StatsCard";
import { useAuth } from "@/hooks/useAuth";
import { type Injection, useInjections } from "@/hooks/useInjections";
import { type Protocol, useProtocols } from "@/hooks/useProtocols";
import { useSettings } from "@/hooks/useSettings";
import { formatAuthError, getAuthErrorCode, login, logout } from "@/lib/auth";
import {
  deleteInjectionForever,
  deleteProtocolForever,
  ensureUserDocument,
  restoreInjection,
  restoreProtocol,
  setActiveProtocol,
  trashInjection,
  trashProtocol,
} from "@/lib/firestore";
import { formatExportDate, formatNumber } from "@/lib/format";
import { getProtocolTheme } from "@/lib/protocolThemes";
import { startOfDay } from "@/lib/schedule";
import { pruneProtocolRefs } from "@/lib/settings";

const LearnMorePage = lazy(() =>
  import("@/features/learn/LearnMorePage").then((m) => ({
    default: m.LearnMorePage,
  })),
);
const OnboardingFlow = lazy(() =>
  import("@/features/onboarding/OnboardingFlow").then((m) => ({
    default: m.OnboardingFlow,
  })),
);
const SettingsScreen = lazy(() =>
  import("@/features/settings/SettingsScreen").then((m) => ({
    default: m.SettingsScreen,
  })),
);

function App() {
  const { user, loading: authLoading, error: authError } = useAuth();
  const {
    protocols,
    loading: protocolsLoading,
    error: protocolsError,
  } = useProtocols(user?.uid);
  const {
    injections,
    loading: injectionsLoading,
    error: injectionsError,
  } = useInjections(user?.uid);
  const {
    settings,
    loaded: settingsLoaded,
    update: updateSettings,
    flush: flushSettings,
  } = useSettings(user?.uid);

  const today = startOfDay(new Date());
  const [viewDate, setViewDate] = useState(() => startOfDay(new Date()));
  const [selectedDate, setSelectedDate] = useState(() =>
    startOfDay(new Date()),
  );
  const [logDialogOpen, setLogDialogOpen] = useState(false);
  const [protocolDialogOpen, setProtocolDialogOpen] = useState(false);
  const [protocolDialogMode, setProtocolDialogMode] = useState<
    "create" | "edit"
  >("create");
  const [editingProtocol, setEditingProtocol] = useState<Protocol | null>(null);
  const [editingInjection, setEditingInjection] = useState<Injection | null>(
    null,
  );
  const [showTrash, setShowTrash] = useState(false);
  const [cycleListOpen, setCycleListOpen] = useState(false);
  const [onboardingDismissed, setOnboardingDismissed] = useState(false);
  const [showLearnMore, setShowLearnMore] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [dayDetailOpen, setDayDetailOpen] = useState(false);
  const [monthDirection, setMonthDirection] = useState(1);
  const calendarRef = useRef<HTMLDivElement>(null);

  // Below lg the day detail lives in a bottom sheet; the sidebar panel is
  // desktop-only.
  const isCompactViewport = useMediaQuery("(max-width: 1023px)");

  // Persisted user preferences (Firestore + localStorage via useSettings).
  const focusActive = settings.focusActiveCycle;
  const protocolOpacities = settings.protocolOpacities;
  const hiddenProtocols = useMemo(
    () =>
      Object.fromEntries(
        settings.hiddenProtocolIds.map((id) => [id, true]),
      ) as Record<string, boolean>,
    [settings.hiddenProtocolIds],
  );

  useEffect(() => {
    if (!user) return;

    ensureUserDocument(user).catch(() => {
      toast.error("Could not initialize your profile.");
    });
  }, [user]);

  useEffect(() => {
    if (!authError) return;
    toast.error(formatAuthError(authError));
  }, [authError]);

  // First-run onboarding: only once settings and data have both loaded, and
  // only for accounts with no data and no completed-onboarding flag.
  const showOnboarding =
    !!user &&
    settingsLoaded &&
    !protocolsLoading &&
    !injectionsLoading &&
    !settings.onboardingComplete &&
    !onboardingDismissed &&
    protocols.length === 0 &&
    injections.length === 0;

  // Garbage-collect preference entries pointing at protocols that no longer
  // exist. Trashed protocols are still in `protocols`, so trash → restore
  // keeps visibility/opacity prefs.
  useEffect(() => {
    if (!user || !settingsLoaded || protocolsLoading || protocolsError) return;
    const ids = new Set(protocols.map((protocol) => protocol.id));
    updateSettings((prev) => pruneProtocolRefs(prev, ids));
  }, [
    user,
    settingsLoaded,
    protocolsLoading,
    protocolsError,
    protocols,
    updateSettings,
  ]);

  // Surface sync problems instead of silently showing stale/empty data.
  const hasSyncError = protocolsError || injectionsError;
  useEffect(() => {
    if (!hasSyncError) return;
    toast.error("Sync problem — showing last known data.", {
      id: "sync-error",
    });
  }, [hasSyncError]);

  const data = useCalendarData({
    protocols,
    injections,
    hiddenProtocols,
    viewDate,
    selectedDate,
    today,
  });

  const {
    trashedProtocols,
    injectionsClean,
    trashedInjections,
    visibleProtocols,
    orderedProtocols,
    protocolLookup,
    activeProtocol,
    protocolDoseMap,
    activeLastLog,
    nextInjectionDate,
    nextInjectionWithinRange,
    daysRemaining,
    mgPerInjection,
    mgPerWeek,
    monthGrid,
    scheduleByDate,
    loggedSummary,
    monthStats,
    logsByDate,
    selectedKey,
    selectedLogs,
    selectedSummary,
    selectedLayerProtocols,
    selectedScheduledProtocols,
    isSelectedPast,
  } = data;

  const activeTheme = useMemo(
    () => getProtocolTheme(activeProtocol?.themeKey),
    [activeProtocol],
  );
  const focusActiveEnabled = focusActive && !!activeProtocol;

  const getProtocolOpacity = (protocolId: string) => {
    return protocolOpacities[protocolId] ?? 1;
  };

  const handleOpacityChange = (protocolId: string, opacity: number) => {
    updateSettings((prev) => {
      const next = { ...prev.protocolOpacities };
      if (opacity >= 1) {
        delete next[protocolId];
      } else {
        next[protocolId] = opacity;
      }
      return { ...prev, protocolOpacities: next };
    });
  };

  const toggleProtocolVisibility = (protocolId: string) => {
    updateSettings((prev) => ({
      ...prev,
      hiddenProtocolIds: prev.hiddenProtocolIds.includes(protocolId)
        ? prev.hiddenProtocolIds.filter((id) => id !== protocolId)
        : [...prev.hiddenProtocolIds, protocolId],
    }));
  };

  const selectedStatus = selectedSummary
    ? selectedSummary.count > 1
      ? `${selectedSummary.count} logs`
      : "Logged"
    : selectedLayerProtocols.length > 0
      ? isSelectedPast
        ? "Past"
        : "Scheduled"
      : "No injection";

  const selectedDose = selectedSummary
    ? `${formatNumber(selectedSummary.totalMg)} mg`
    : selectedLayerProtocols.length > 0
      ? `${formatNumber(protocolDoseMap.get(selectedLayerProtocols[0]) ?? 0)} mg`
      : "--";

  const handleLogin = async () => {
    try {
      await login();
    } catch (error) {
      const code = getAuthErrorCode(error) ?? "";
      // Closing the popup is a deliberate cancel, not a failure.
      if (
        code === "auth/popup-closed-by-user" ||
        code === "auth/cancelled-popup-request"
      ) {
        return;
      }
      toast.error(formatAuthError(error));
    }
  };

  const handleLogout = async () => {
    try {
      flushSettings();
      await logout();
    } catch {
      toast.error("Sign out failed. Please try again.");
    }
  };

  const handleOpenLogDialog = (injection?: Injection) => {
    setEditingInjection(injection ?? null);
    setLogDialogOpen(true);
  };

  const handleLogDialogChange = (open: boolean) => {
    setLogDialogOpen(open);
    if (!open) {
      setEditingInjection(null);
    }
  };

  const handleOpenNewCycle = () => {
    setEditingProtocol(null);
    setProtocolDialogMode("create");
    setProtocolDialogOpen(true);
  };

  const handleEditCycle = (protocol: Protocol) => {
    setEditingProtocol(protocol);
    setProtocolDialogMode("edit");
    setProtocolDialogOpen(true);
  };

  const handleOpenCycleList = () => {
    setCycleListOpen(true);
  };

  const handleCreateFromCycleList = () => {
    setCycleListOpen(false);
    handleOpenNewCycle();
  };

  const handleEditFromCycleList = (protocol: Protocol) => {
    setCycleListOpen(false);
    handleEditCycle(protocol);
  };

  const handleSelectDate = (date: Date) => {
    setSelectedDate(startOfDay(date));
    if (
      date.getMonth() !== viewDate.getMonth() ||
      date.getFullYear() !== viewDate.getFullYear()
    ) {
      setViewDate(startOfDay(new Date(date.getFullYear(), date.getMonth(), 1)));
    }
    if (isCompactViewport) {
      setDayDetailOpen(true);
    }
  };

  const shiftMonth = (offset: number) => {
    setMonthDirection(offset > 0 ? 1 : -1);
    const next = new Date(
      viewDate.getFullYear(),
      viewDate.getMonth() + offset,
      1,
    );
    setViewDate(startOfDay(next));
    setSelectedDate(startOfDay(next));
  };

  const jumpToToday = () => {
    const today = startOfDay(new Date());
    setViewDate(today);
    setSelectedDate(today);
  };

  const handleExportCalendar = async () => {
    if (!calendarRef.current) {
      toast.error("Calendar export is not available yet.");
      return;
    }

    try {
      const dataUrl = await toJpeg(calendarRef.current, {
        quality: 0.95,
        // 3x rasterization is memory-heavy on phones.
        pixelRatio: isCompactViewport ? 2 : 3,
        cacheBust: true,
        backgroundColor: "#0b0f14",
        filter: (node) => {
          if (!(node instanceof HTMLElement)) return true;
          return node.dataset.exportIgnore !== "true";
        },
      });

      const link = document.createElement("a");
      link.download = `deepshot-calendar-${formatExportDate(viewDate)}.jpg`;
      link.href = dataUrl;
      link.click();
      toast.success("Calendar exported.");
    } catch {
      toast.error("Export failed. Try again.");
    }
  };

  const handleTrashProtocol = async (protocol: Protocol) => {
    if (!user) return;
    try {
      await trashProtocol({ uid: user.uid, protocolId: protocol.id });
      toast.success("Cycle moved to trash.");
    } catch {
      toast.error("Could not move cycle to trash.");
    }
  };

  const handleSetActiveCycle = async (protocol: Protocol) => {
    if (!user) return;
    try {
      await setActiveProtocol({ uid: user.uid, protocolId: protocol.id });
      toast.success(`"${protocol.name}" is now active.`);
    } catch {
      toast.error("Could not set active cycle.");
    }
  };

  const handleRestoreProtocol = async (protocol: Protocol) => {
    if (!user) return;
    try {
      await restoreProtocol({ uid: user.uid, protocolId: protocol.id });
      toast.success("Cycle restored.");
    } catch {
      toast.error("Could not restore cycle.");
    }
  };

  const handleTrashInjection = async (injection: Injection) => {
    if (!user) return;
    try {
      await trashInjection({ uid: user.uid, injectionId: injection.id });
      toast.success("Injection moved to trash.");
    } catch {
      toast.error("Could not move injection to trash.");
    }
  };

  const handleRestoreInjection = async (injection: Injection) => {
    if (!user) return;
    try {
      await restoreInjection({ uid: user.uid, injectionId: injection.id });
      toast.success("Injection restored.");
    } catch {
      toast.error("Could not restore injection.");
    }
  };

  const handleDeleteProtocolForever = async (protocol: Protocol) => {
    if (!user) return;
    try {
      await deleteProtocolForever({ uid: user.uid, protocolId: protocol.id });
      toast.success("Cycle permanently deleted.");
    } catch {
      toast.error("Could not delete cycle.");
    }
  };

  const handleDeleteInjectionForever = async (injection: Injection) => {
    if (!user) return;
    try {
      await deleteInjectionForever({
        uid: user.uid,
        injectionId: injection.id,
      });
      toast.success("Injection permanently deleted.");
    } catch {
      toast.error("Could not delete injection.");
    }
  };

  const handleOnboardingComplete = () => {
    setOnboardingDismissed(true);
    updateSettings((prev) => ({ ...prev, onboardingComplete: true }));
  };

  if (authLoading || protocolsLoading || injectionsLoading) {
    return (
      <div className="min-h-screen app-shell text-foreground flex items-center justify-center">
        <div className="aurora-background" />
        <DashboardSkeleton />
      </div>
    );
  }

  return (
    // Overrides the app-level MotionConfig when the user forces reduced motion.
    <MotionConfig
      reducedMotion={settings.motion === "reduced" ? "always" : "user"}
    >
    <AppShell>
        {showOnboarding && (
          <Suspense fallback={null}>
            <OnboardingFlow onComplete={handleOnboardingComplete} />
          </Suspense>
        )}

        {showLearnMore && (
          <Suspense fallback={null}>
            <LearnMorePage onClose={() => setShowLearnMore(false)} />
          </Suspense>
        )}

        <Header
          user={user}
          canLog={!!activeProtocol}
          onLogInjection={() => handleOpenLogDialog()}
          onOpenCycleList={handleOpenCycleList}
          onOpenNewCycle={handleOpenNewCycle}
          onOpenSettings={() => setShowSettings(true)}
          onLogin={handleLogin}
          onLogout={handleLogout}
        />

        <main
          id="main-content"
          className="flex-1 min-h-0 flex flex-col pb-20 md:pb-0"
        >
          {!user ? (
            <LandingScreen
              onLogin={handleLogin}
              onLearnMore={() => setShowLearnMore(true)}
            />
          ) : !activeProtocol ? (
            <NoCycleCard onCreate={handleOpenNewCycle} />
          ) : (
            <div className="flex-1 min-h-0 grid gap-4 p-3 md:p-4 lg:grid-cols-[360px_minmax(0,1fr)] xl:grid-cols-[400px_minmax(0,1fr)]">
              <section className="order-2 lg:order-1 min-h-0 flex flex-col gap-3">
                <ActiveCycleCard
                  activeProtocol={activeProtocol}
                  activeTheme={activeTheme}
                  activeLastLog={activeLastLog}
                  nextInjectionDate={nextInjectionDate}
                  nextInjectionWithinRange={nextInjectionWithinRange}
                  daysRemaining={daysRemaining}
                  mgPerInjection={mgPerInjection}
                  mgPerWeek={mgPerWeek}
                  onOpenNewCycle={handleOpenNewCycle}
                />

                <LevelCurvePanel
                  activeProtocol={activeProtocol}
                  injections={injectionsClean}
                  today={today}
                />

                <StatsCard monthStats={monthStats} injections={injectionsClean} />

                <LayerControls
                  orderedProtocols={orderedProtocols}
                  visibleProtocols={visibleProtocols}
                  focusActiveEnabled={focusActiveEnabled}
                  hasActiveProtocol={!!activeProtocol}
                  showTrash={showTrash}
                  trashedProtocols={trashedProtocols}
                  trashedInjections={trashedInjections}
                  getProtocolOpacity={getProtocolOpacity}
                  onToggleFocus={() =>
                    updateSettings((prev) => ({
                      ...prev,
                      focusActiveCycle: !prev.focusActiveCycle,
                    }))
                  }
                  onToggleTrash={() => setShowTrash((prev) => !prev)}
                  onToggleVisibility={toggleProtocolVisibility}
                  onOpacityChange={handleOpacityChange}
                  onEditCycle={handleEditCycle}
                  onTrashProtocol={handleTrashProtocol}
                  onSetActiveCycle={handleSetActiveCycle}
                  onRestoreProtocol={handleRestoreProtocol}
                  onRestoreInjection={handleRestoreInjection}
                />

                <div className="hidden lg:block">
                  <DayDetailPanel
                    selectedDate={selectedDate}
                    selectedKey={selectedKey}
                    selectedStatus={selectedStatus}
                    selectedDose={selectedDose}
                    selectedScheduledProtocols={selectedScheduledProtocols}
                    selectedLogs={selectedLogs}
                    isSelectedPast={isSelectedPast}
                    protocolLookup={protocolLookup}
                    onEditLog={handleOpenLogDialog}
                    onTrashLog={handleTrashInjection}
                  />
                </div>
              </section>

              <CalendarScreen
                calendarRef={calendarRef}
                viewDate={viewDate}
                monthDirection={monthDirection}
                compactCells={settings.calendarDensity === "compact"}
                monthGrid={monthGrid}
                monthStats={monthStats}
                today={today}
                selectedDate={selectedDate}
                orderedProtocols={orderedProtocols}
                activeProtocol={activeProtocol}
                activeTheme={activeTheme}
                visibleProtocols={visibleProtocols}
                protocolLookup={protocolLookup}
                scheduleByDate={scheduleByDate}
                logsByDate={logsByDate}
                loggedSummary={loggedSummary}
                protocolDoseMap={protocolDoseMap}
                focusActiveEnabled={focusActiveEnabled}
                getProtocolOpacity={getProtocolOpacity}
                onShiftMonth={shiftMonth}
                onJumpToday={jumpToToday}
                onExport={handleExportCalendar}
                onSetActiveCycle={handleSetActiveCycle}
                onSelectDate={handleSelectDate}
              />
            </div>
          )}
        </main>

        {user && (
          <MobileNav
            onTodayClick={() => {
              setShowSettings(false);
              jumpToToday();
            }}
            onLogClick={() => handleOpenLogDialog()}
            onCyclesClick={handleOpenCycleList}
            onSettingsClick={() => setShowSettings(true)}
            canLog={!!activeProtocol}
          />
        )}

        {user && isCompactViewport && (
          <DayDetailSheet
            open={dayDetailOpen}
            onOpenChange={setDayDetailOpen}
            selectedDate={selectedDate}
            selectedKey={selectedKey}
            selectedStatus={selectedStatus}
            selectedDose={selectedDose}
            selectedScheduledProtocols={selectedScheduledProtocols}
            selectedLogs={selectedLogs}
            isSelectedPast={isSelectedPast}
            protocolLookup={protocolLookup}
            canLog={!!activeProtocol}
            onEditLog={(log) => {
              setDayDetailOpen(false);
              handleOpenLogDialog(log);
            }}
            onTrashLog={handleTrashInjection}
            onLogForDay={() => {
              setDayDetailOpen(false);
              handleOpenLogDialog();
            }}
          />
        )}

        {user && showSettings && (
          <Suspense fallback={null}>
            <SettingsScreen
              user={user}
              settings={settings}
              onUpdateSettings={updateSettings}
              protocols={protocols}
              injections={injections}
              activeProtocol={activeProtocol}
              cleanProtocols={orderedProtocols}
              trashedProtocols={trashedProtocols}
              trashedInjections={trashedInjections}
              onSetActiveCycle={handleSetActiveCycle}
              onRestoreProtocol={handleRestoreProtocol}
              onRestoreInjection={handleRestoreInjection}
              onDeleteProtocolForever={handleDeleteProtocolForever}
              onDeleteInjectionForever={handleDeleteInjectionForever}
              onBack={() => setShowSettings(false)}
              onExportCalendar={handleExportCalendar}
              onSignOut={() => {
                setShowSettings(false);
                handleLogout();
              }}
            />
          </Suspense>
        )}

        <CycleListDialog
          open={cycleListOpen}
          onOpenChange={setCycleListOpen}
          protocols={orderedProtocols}
          activeProtocolId={activeProtocol?.id}
          visibleProtocols={visibleProtocols}
          onToggleVisibility={toggleProtocolVisibility}
          onEdit={handleEditFromCycleList}
          onTrash={handleTrashProtocol}
          onSetActive={handleSetActiveCycle}
          onCreate={handleCreateFromCycleList}
        />

        <InjectionDialog
          open={logDialogOpen}
          onOpenChange={handleLogDialogChange}
          uid={user?.uid}
          protocol={activeProtocol}
          protocolName={
            editingInjection
              ? protocolLookup.get(editingInjection.protocolId)?.name
              : undefined
          }
          initialDate={selectedDate}
          initialInjection={editingInjection}
        />

        <ProtocolDialog
          open={protocolDialogOpen}
          onOpenChange={setProtocolDialogOpen}
          uid={user?.uid}
          mode={protocolDialogMode}
          initialProtocol={
            editingProtocol ??
            (protocolDialogMode === "edit" ? activeProtocol : null)
          }
          defaultStartDate={selectedDate}
        />
    </AppShell>
    </MotionConfig>
  );
}

export default App;
