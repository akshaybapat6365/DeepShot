import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import type { Injection } from "@/hooks/useInjections";
import type { Protocol } from "@/hooks/useProtocols";
import { LevelCurvePanel } from "./LevelCurvePanel";

const protocol: Protocol = {
  id: "p1",
  name: "TRT",
  startDate: new Date(2026, 4, 1),
  endDate: null,
  intervalDays: 3.5,
  concentrationMgPerMl: 200,
  doseMl: 0.35,
  isActive: true,
  themeKey: "amber",
  esterKey: "enanthate",
};

const injections: Injection[] = [
  {
    id: "i1",
    protocolId: "p1",
    date: new Date(2026, 5, 15),
    doseMl: 0.35,
    concentrationMgPerMl: 200,
    doseMg: 70,
  },
  {
    id: "i2",
    protocolId: "p1",
    date: new Date(2026, 5, 18),
    doseMl: 0.35,
    concentrationMgPerMl: 200,
    doseMg: 70,
  },
];

describe("LevelCurvePanel", () => {
  it("renders the estimate with disclaimer and ester context", () => {
    render(
      <LevelCurvePanel
        activeProtocol={protocol}
        injections={injections}
        today={new Date(2026, 5, 20)}
      />,
    );
    expect(screen.getByText("Estimated T")).toBeInTheDocument();
    expect(screen.getByText("of steady state")).toBeInTheDocument();
    expect(screen.getByText(/not medical advice/i)).toBeInTheDocument();
    expect(screen.getByText(/Enanthate · 70 mg/)).toBeInTheDocument();
    // Two recent shots → a meaningful non-zero current level.
    const pct = screen.getByText(/%$/);
    expect(Number.parseInt(pct.textContent!)).toBeGreaterThan(0);
  });

  it("handles a protocol with no logs yet", () => {
    render(
      <LevelCurvePanel
        activeProtocol={{ ...protocol, esterKey: undefined }}
        injections={[]}
        today={new Date(2026, 5, 20)}
      />,
    );
    expect(screen.getByText("0%")).toBeInTheDocument();
  });
});
