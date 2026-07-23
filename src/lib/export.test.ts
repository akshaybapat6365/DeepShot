import { describe, expect, it } from "vitest";

import type { Injection } from "@/hooks/useInjections";
import type { Protocol } from "@/hooks/useProtocols";
import {
  buildExportJson,
  buildInjectionsCsv,
  buildProtocolsCsv,
  csvField,
} from "./export";

const protocol: Protocol = {
  id: "p1",
  name: 'Cut, "phase" 1',
  startDate: new Date(2026, 5, 1),
  endDate: null,
  intervalDays: 3.5,
  concentrationMgPerMl: 200,
  doseMl: 0.35,
  isActive: true,
  themeKey: "amber",
  notes: "line1\nline2",
};

const injection: Injection = {
  id: "i1",
  protocolId: "p1",
  date: new Date(2026, 5, 4),
  doseMl: 0.35,
  concentrationMgPerMl: 200,
  doseMg: 70,
  notes: "",
};

describe("csvField (RFC 4180)", () => {
  it("passes plain fields through and quotes special ones", () => {
    expect(csvField("plain")).toBe("plain");
    expect(csvField(42)).toBe("42");
    expect(csvField(null)).toBe("");
    expect(csvField("a,b")).toBe('"a,b"');
    expect(csvField('say "hi"')).toBe('"say ""hi"""');
    expect(csvField("a\nb")).toBe('"a\nb"');
  });
});

describe("CSV builders", () => {
  it("produces a header plus one row per protocol with quoting intact", () => {
    const out = buildProtocolsCsv([protocol]);
    const lines = out.split("\r\n");
    expect(lines[0].startsWith("name,startDate")).toBe(true);
    expect(lines[1]).toContain('"Cut, ""phase"" 1"');
    expect(lines[1]).toContain("2026-06-01");
    expect(lines[1]).toContain("70"); // mgPerInjection
  });

  it("maps injection protocolId to the protocol name", () => {
    const out = buildInjectionsCsv([injection], new Map([["p1", "Cut 1"]]));
    expect(out).toContain("2026-06-04,Cut 1,0.35,200,70");
  });
});

describe("buildExportJson", () => {
  it("round-trips through JSON.parse with ISO dates and version", () => {
    const parsed = JSON.parse(buildExportJson([protocol], [injection]));
    expect(parsed.app).toBe("DeepShot");
    expect(parsed.version).toBe(1);
    expect(parsed.protocols).toHaveLength(1);
    expect(parsed.protocols[0].startDate).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(parsed.injections[0].doseMg).toBe(70);
  });
});
