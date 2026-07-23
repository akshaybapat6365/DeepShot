import { useCallback, useEffect, useRef, useState } from "react";
import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";

import { db } from "@/lib/firebase";
import {
  type Settings,
  defaultSettings,
  migrateLegacy,
  needsMigration,
  normalizeSettings,
  readCachedSettings,
  writeCachedSettings,
} from "@/lib/settings";

const WRITE_DEBOUNCE_MS = 600;
const LEGACY_ONBOARDING_KEY = "deepshot-onboarding-complete";

const persistSettings = (uid: string, settings: Settings) =>
  setDoc(
    doc(db, "users", uid),
    { settings, updatedAt: serverTimestamp() },
    // mergeFields replaces the whole `settings` map (removed keys actually
    // disappear) while leaving root fields like createdAt untouched.
    { mergeFields: ["settings", "updatedAt"] },
  );

/**
 * User settings backed by Firestore (source of truth) with a localStorage
 * cache for instant hydration. Mutations apply optimistically, cache
 * immediately, and flush to Firestore on a trailing debounce (plus pagehide).
 * While a local change is pending, incoming snapshots are ignored so a stale
 * echo can never revert the UI.
 */
export function useSettings(uid?: string) {
  const [state, setState] = useState<{
    settings: Settings;
    loadedUid: string | null;
  }>(() => ({ settings: defaultSettings(), loadedUid: null }));

  const uidRef = useRef<string | undefined>(uid);
  const settingsRef = useRef(state.settings);
  const dirtyRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flush = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const flushUid = uidRef.current;
    if (!flushUid || !dirtyRef.current) return;
    const snapshot = settingsRef.current;
    persistSettings(flushUid, snapshot)
      .then(() => {
        // Only clear dirty if nothing newer arrived while the write was
        // in flight.
        if (settingsRef.current === snapshot) dirtyRef.current = false;
      })
      .catch(() => {
        // Keep dirty; the next mutation or pagehide retries. The local cache
        // still has the value, so nothing is lost from the user's view.
      });
  }, []);

  const update = useCallback(
    (updater: (prev: Settings) => Settings) => {
      const next = updater(settingsRef.current);
      if (next === settingsRef.current) return;
      settingsRef.current = next;
      dirtyRef.current = true;
      const currentUid = uidRef.current;
      if (currentUid) writeCachedSettings(currentUid, next);
      setState((prev) => ({ ...prev, settings: next }));
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(flush, WRITE_DEBOUNCE_MS);
    },
    [flush],
  );

  useEffect(() => {
    uidRef.current = uid;
    if (!uid) {
      dirtyRef.current = false;
      settingsRef.current = defaultSettings();
      setState({ settings: settingsRef.current, loadedUid: null });
      return;
    }

    // Instant hydration from the local cache while Firestore connects.
    const cached = readCachedSettings(uid);
    dirtyRef.current = false;
    settingsRef.current = cached ?? defaultSettings();
    setState({
      settings: settingsRef.current,
      loadedUid: cached ? uid : null,
    });

    const unsubscribe = onSnapshot(
      doc(db, "users", uid),
      (snap) => {
        if (uidRef.current !== uid) return;
        const raw = snap.exists() ? snap.data().settings : undefined;

        if (needsMigration(raw)) {
          const legacyOnboarding =
            localStorage.getItem(LEGACY_ONBOARDING_KEY) !== null;
          const migrated = migrateLegacy(raw, legacyOnboarding);
          // Don't clobber changes the user already made this session.
          if (!dirtyRef.current) {
            settingsRef.current = migrated;
            setState({ settings: migrated, loadedUid: uid });
          }
          writeCachedSettings(uid, settingsRef.current);
          persistSettings(uid, settingsRef.current)
            .then(() => localStorage.removeItem(LEGACY_ONBOARDING_KEY))
            .catch(() => {
              // Offline/permission hiccup: the migration re-runs on the next
              // snapshot; the legacy key stays until it succeeds.
            });
          return;
        }

        if (dirtyRef.current) return; // pending local change wins
        const next = normalizeSettings(raw);
        settingsRef.current = next;
        writeCachedSettings(uid, next);
        setState({ settings: next, loadedUid: uid });
      },
      () => {
        // Read error: keep whatever we have (cache or defaults) and stop
        // blocking consumers on `loaded`.
        if (uidRef.current !== uid) return;
        setState((prev) => ({ ...prev, loadedUid: uid }));
      },
    );

    return () => unsubscribe();
  }, [uid]);

  // Flush pending writes when the tab is backgrounded or closed. With the
  // persistent Firestore cache the write is durably queued even mid-unload.
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [flush]);

  return {
    settings: state.settings,
    loaded: uid ? state.loadedUid === uid : false,
    update,
    flush,
  };
}
