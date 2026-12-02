import { describe, expect, it } from "vitest";
import { computeEvmMetrics, deriveAsOfCostState } from "../evm";
import { MOCK_BUDGET_LINES, MOCK_EVM_SNAPSHOTS } from "@/mocks";

describe("Pure EVM Calculator", () => {
  it("computes standard EVM indices and variances for 2-decimal currency (AED)", () => {
    const out = computeEvmMetrics({
      bac: 320_000_000,
      pv: 204_800_000,
      ev: 198_400_000,
      ac: 196_435_643.56,
      currencyCode: "AED",
    });

    expect(out.cv).toBe(1_964_356.44);
    expect(out.sv).toBe(-6_400_000);
    expect(out.cpi).toBe(1.01);
    expect(out.spi).toBe(0.97);
    expect(out.vac).toBeGreaterThan(0);
    expect(out.tcpi).toBeLessThan(1);
  });

  it("preserves 3-decimal minor unit precision for Kuwaiti Dinar (KWD)", () => {
    const out = computeEvmMetrics({
      bac: 18_450_000,
      pv: 10_147_500,
      ev: 8_856_000,
      ac: 9_731_868.132,
      currencyCode: "KWD",
    });

    expect(out.cv).toBe(-875_868.132);
    expect(out.sv).toBe(-1_291_500);
    expect(out.cpi).toBe(0.91);
    expect(out.spi).toBe(0.87);
    expect(out.eac.toFixed(3)).toMatch(/\.\d{3}$/);
    expect(out.etc.toFixed(3)).toMatch(/\.\d{3}$/);
  });

  it("handles zero AC/PV safely without NaN or Infinity", () => {
    const out = computeEvmMetrics({
      bac: 10_000_000,
      pv: 0,
      ev: 0,
      ac: 0,
      currencyCode: "INR",
    });

    expect(out.cpi).toBe(1);
    expect(out.spi).toBe(1);
    expect(out.eac).toBe(10_000_000);
  });

  it("derives deterministic historical state when an earlier asOf date is selected", () => {
    const base = MOCK_EVM_SNAPSHOTS["proj-kwi-03"];
    if (!base) throw new Error("Missing KWI snapshot");
    const lines = MOCK_BUDGET_LINES.filter((l) => l.projectId === "proj-kwi-03");
    const earlier = deriveAsOfCostState(base, lines, "2026-10-15");

    expect(earlier.snapshot.asOfDate).toBe("2026-10-15");
    expect(earlier.snapshot.pv).toBeLessThan(base.pv);
    expect(earlier.snapshot.ac).toBeLessThan(base.ac);
    expect(earlier.sCurve).toHaveLength(6);
  });
});
