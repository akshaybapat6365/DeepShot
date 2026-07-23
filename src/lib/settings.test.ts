import { describe, expect, it } from "vitest";

import {
  defaultSettings,
  migrateLegacy,
  needsMigration,
  normalizeSettings,
  pruneProtocolRefs,
} from "./settings";

describe("normalizeSettings", () => {
  it("returns defaults for junk input", () => {
    const base = defaultSettings();
    expect(normalizeSettings(null)).toEqual(base);
    expect(normalizeSettings("nope")).toEqual(base);
    expect(normalizeSettings(42)).toEqual(base);
    expect(normalizeSettings([])).toEqual(base);
  });

  it("keeps valid fields and drops unknown keys", () => {
    const settings = normalizeSettings({
      timezone: "America/Denver",
      defaultProtocol: "abc",
      focusActiveCycle: false,
      calendarDensity: "compact",
      motion: "reduced",
      onboardingComplete: true,
      bogus: "dropped",
    });
    expect(settings.timezone).toBe("America/Denver");
    expect(settings.defaultProtocol).toBe("abc");
    expect(settings.focusActiveCycle).toBe(false);
    expect(settings.calendarDensity).toBe("compact");
    expect(settings.motion).toBe("reduced");
    expect(settings.onboardingComplete).toBe(true);
    expect("bogus" in settings).toBe(false);
  });

  it("clamps opacities into [0.1, 1] and omits full-opacity entries", () => {
    const settings = normalizeSettings({
      protocolOpacities: { a: 0.5, b: -3, c: 2, d: 1, e: "bad", f: NaN },
    });
    expect(settings.protocolOpacities).toEqual({ a: 0.5, b: 0.1 });
  });

  it("filters non-string ids from hiddenProtocolIds", () => {
    const settings = normalizeSettings({
      hiddenProtocolIds: ["a", 7, null, "", "b"],
    });
    expect(settings.hiddenProtocolIds).toEqual(["a", "b"]);
  });
});

describe("migration", () => {
  it("flags legacy docs and junk as needing migration", () => {
    expect(needsMigration(undefined)).toBe(true);
    expect(needsMigration({ timezone: "UTC", defaultProtocol: null })).toBe(
      true,
    );
    expect(needsMigration({ version: 1 })).toBe(false);
  });

  it("migrates the legacy {timezone, defaultProtocol} doc shape", () => {
    const settings = migrateLegacy(
      { timezone: "Europe/Berlin", defaultProtocol: "p1" },
      false,
    );
    expect(settings.version).toBe(1);
    expect(settings.timezone).toBe("Europe/Berlin");
    expect(settings.defaultProtocol).toBe("p1");
    expect(settings.onboardingComplete).toBe(false);
  });

  it("folds the legacy localStorage onboarding flag in", () => {
    expect(migrateLegacy({}, true).onboardingComplete).toBe(true);
    expect(
      migrateLegacy({ onboardingComplete: true }, false).onboardingComplete,
    ).toBe(true);
  });
});

describe("pruneProtocolRefs", () => {
  const base = {
    ...defaultSettings(),
    defaultProtocol: "p1",
    hiddenProtocolIds: ["p1", "p2"],
    protocolOpacities: { p1: 0.4, p3: 0.6 },
  };

  it("returns the same reference when everything still exists", () => {
    const pruned = pruneProtocolRefs(base, new Set(["p1", "p2", "p3"]));
    expect(pruned).toBe(base);
  });

  it("keeps trashed protocols (ids still present) so restore keeps prefs", () => {
    // Trashed protocols remain in the snapshot, so their ids stay in the set.
    const pruned = pruneProtocolRefs(base, new Set(["p1", "p2", "p3"]));
    expect(pruned.hiddenProtocolIds).toContain("p2");
  });

  it("drops references to deleted protocols and clears a dead default", () => {
    const pruned = pruneProtocolRefs(base, new Set(["p2"]));
    expect(pruned).not.toBe(base);
    expect(pruned.defaultProtocol).toBeNull();
    expect(pruned.hiddenProtocolIds).toEqual(["p2"]);
    expect(pruned.protocolOpacities).toEqual({});
  });
});
