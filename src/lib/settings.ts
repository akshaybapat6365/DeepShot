export type Settings = {
  version: 1;
  timezone: string;
  defaultProtocol: string | null;
  focusActiveCycle: boolean;
  hiddenProtocolIds: string[];
  protocolOpacities: Record<string, number>;
  calendarDensity: "comfortable" | "compact";
  motion: "system" | "reduced";
  onboardingComplete: boolean;
};

export const SETTINGS_VERSION = 1 as const;

export const MIN_LAYER_OPACITY = 0.1;

export const detectTimezone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone ?? "UTC";
  } catch {
    return "UTC";
  }
};

export const defaultSettings = (): Settings => ({
  version: SETTINGS_VERSION,
  timezone: detectTimezone(),
  defaultProtocol: null,
  focusActiveCycle: true,
  hiddenProtocolIds: [],
  protocolOpacities: {},
  calendarDensity: "comfortable",
  motion: "system",
  onboardingComplete: false,
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const clampOpacity = (value: number) =>
  Math.min(1, Math.max(MIN_LAYER_OPACITY, value));

/**
 * Tolerant parse of anything (Firestore doc data, cached localStorage JSON,
 * corrupt input) into a valid Settings object. Unknown keys are dropped,
 * opacities are clamped to [MIN_LAYER_OPACITY, 1], and full-opacity entries
 * are omitted since 1 is the default.
 */
export function normalizeSettings(raw: unknown): Settings {
  const base = defaultSettings();
  if (!isRecord(raw)) return base;

  if (typeof raw.timezone === "string" && raw.timezone) {
    base.timezone = raw.timezone;
  }
  if (typeof raw.defaultProtocol === "string" && raw.defaultProtocol) {
    base.defaultProtocol = raw.defaultProtocol;
  }
  if (typeof raw.focusActiveCycle === "boolean") {
    base.focusActiveCycle = raw.focusActiveCycle;
  }
  if (Array.isArray(raw.hiddenProtocolIds)) {
    base.hiddenProtocolIds = raw.hiddenProtocolIds.filter(
      (id): id is string => typeof id === "string" && id.length > 0,
    );
  }
  if (isRecord(raw.protocolOpacities)) {
    const opacities: Record<string, number> = {};
    for (const [id, value] of Object.entries(raw.protocolOpacities)) {
      if (typeof value !== "number" || !Number.isFinite(value)) continue;
      const clamped = clampOpacity(value);
      if (clamped < 1) opacities[id] = clamped;
    }
    base.protocolOpacities = opacities;
  }
  if (raw.calendarDensity === "compact") base.calendarDensity = "compact";
  if (raw.motion === "reduced") base.motion = "reduced";
  if (typeof raw.onboardingComplete === "boolean") {
    base.onboardingComplete = raw.onboardingComplete;
  }
  return base;
}

/**
 * Build a v1 Settings object from the legacy Firestore `settings` map
 * ({ timezone, defaultProtocol } — written since v1 of the app but never read)
 * plus the legacy `deepshot-onboarding-complete` localStorage flag.
 */
export function migrateLegacy(
  docSettings: unknown,
  legacyOnboardingComplete: boolean,
): Settings {
  const settings = normalizeSettings(docSettings);
  settings.onboardingComplete =
    settings.onboardingComplete || legacyOnboardingComplete;
  return settings;
}

export const needsMigration = (raw: unknown): boolean =>
  !isRecord(raw) || raw.version !== SETTINGS_VERSION;

/**
 * Drop hidden/opacity entries that reference protocols that no longer exist.
 * `existingIds` must include trashed protocols (trash → restore keeps prefs).
 * Returns the SAME reference when nothing changed so callers can cheaply
 * detect no-ops.
 */
export function pruneProtocolRefs(
  settings: Settings,
  existingIds: Set<string>,
): Settings {
  const hidden = settings.hiddenProtocolIds.filter((id) => existingIds.has(id));
  const opacityEntries = Object.entries(settings.protocolOpacities).filter(
    ([id]) => existingIds.has(id),
  );
  const defaultGone =
    settings.defaultProtocol !== null &&
    !existingIds.has(settings.defaultProtocol);

  const unchanged =
    hidden.length === settings.hiddenProtocolIds.length &&
    opacityEntries.length ===
      Object.keys(settings.protocolOpacities).length &&
    !defaultGone;
  if (unchanged) return settings;

  return {
    ...settings,
    defaultProtocol: defaultGone ? null : settings.defaultProtocol,
    hiddenProtocolIds: hidden,
    protocolOpacities: Object.fromEntries(opacityEntries),
  };
}

export const settingsCacheKey = (uid: string) => `deepshot:settings:v1:${uid}`;

export function readCachedSettings(uid: string): Settings | null {
  try {
    const raw = localStorage.getItem(settingsCacheKey(uid));
    if (!raw) return null;
    return normalizeSettings(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function writeCachedSettings(uid: string, settings: Settings) {
  try {
    localStorage.setItem(settingsCacheKey(uid), JSON.stringify(settings));
  } catch {
    // Storage full/unavailable — cache is best-effort; Firestore remains
    // the source of truth.
  }
}
