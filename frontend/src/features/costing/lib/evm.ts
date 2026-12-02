import type { BudgetLineDto, EvmSnapshotDto } from "@/lib/api/contracts";
import { roundToMinorUnits, type CurrencyCode } from "@/lib/format";

export interface EvmCalculationInput {
  bac: number;
  pv: number;
  ev: number;
  ac: number;
  currencyCode: CurrencyCode;
}

export interface EvmCalculationOutput {
  bac: number;
  pv: number;
  ev: number;
  ac: number;
  cv: number;
  sv: number;
  cpi: number;
  spi: number;
  eac: number;
  etc: number;
  vac: number;
  tcpi: number;
}

export interface CostSCurvePoint {
  period: string;
  pv: number;
  ev: number;
  ac: number | null;
  projectedEac: number | null;
}

/**
 * Pure Earned Value Management calculator supporting both 2-decimal and
 * 3-decimal currencies (KWD, OMR, BHD) without floating-point drift.
 */
export function computeEvmMetrics(input: EvmCalculationInput): EvmCalculationOutput {
  const { currencyCode } = input;
  const bac = roundToMinorUnits(input.bac, currencyCode);
  const pv = roundToMinorUnits(input.pv, currencyCode);
  const ev = roundToMinorUnits(input.ev, currencyCode);
  const ac = roundToMinorUnits(input.ac, currencyCode);

  const cv = roundToMinorUnits(ev - ac, currencyCode);
  const sv = roundToMinorUnits(ev - pv, currencyCode);

  const cpi = ac > 0 ? Number((ev / ac).toFixed(2)) : 1;
  const spi = pv > 0 ? Number((ev / pv).toFixed(2)) : 1;

  const rawCpi = ac > 0 ? ev / ac : 1;
  const eac = roundToMinorUnits(rawCpi > 0 ? bac / rawCpi : bac, currencyCode);
  const etc = roundToMinorUnits(Math.max(0, eac - ac), currencyCode);
  const vac = roundToMinorUnits(bac - eac, currencyCode);

  const remainingWork = bac - ev;
  const remainingFunds = bac - ac;
  const tcpi =
    remainingFunds > 0 ? Number((remainingWork / remainingFunds).toFixed(2)) : 1;

  return {
    bac,
    pv,
    ev,
    ac,
    cv,
    sv,
    cpi,
    spi,
    eac,
    etc,
    vac,
    tcpi,
  };
}

/**
 * Computes a deterministic EVM snapshot and cumulative Cost S-Curve scaled to
 * the user-selected `"asOf"` cutoff date from URL state.
 */
export function deriveAsOfCostState(
  baseSnapshot: EvmSnapshotDto,
  budgetLines: BudgetLineDto[],
  asOfDate: string,
): {
  snapshot: EvmSnapshotDto;
  lines: BudgetLineDto[];
  sCurve: CostSCurvePoint[];
} {
  const baseMs = Date.parse(`${baseSnapshot.asOfDate.slice(0, 10)}T00:00:00Z`);
  const targetMs = Date.parse(`${asOfDate.slice(0, 10)}T00:00:00Z`);

  // Factor scales smoothly between 0.35 and 1.0 when stepping earlier than base snapshot date
  let ratio = 1;
  if (Number.isFinite(baseMs) && Number.isFinite(targetMs) && targetMs < baseMs) {
    const daysEarlier = Math.min(180, Math.round((baseMs - targetMs) / 86_400_000));
    ratio = Math.max(0.35, 1 - daysEarlier / 240);
  }

  const pv = roundToMinorUnits(baseSnapshot.pv * ratio, baseSnapshot.currencyCode);
  const ev = roundToMinorUnits(baseSnapshot.ev * ratio, baseSnapshot.currencyCode);
  const ac = roundToMinorUnits(baseSnapshot.ac * ratio, baseSnapshot.currencyCode);

  const metrics = computeEvmMetrics({
    bac: baseSnapshot.bac,
    pv,
    ev,
    ac,
    currencyCode: baseSnapshot.currencyCode,
  });

  const snapshot: EvmSnapshotDto = {
    ...baseSnapshot,
    asOfDate,
    pv: metrics.pv,
    ev: metrics.ev,
    ac: metrics.ac,
    cv: metrics.cv,
    sv: metrics.sv,
    cpi: metrics.cpi,
    spi: metrics.spi,
    eac: metrics.eac,
    etc: metrics.etc,
    vac: metrics.vac,
    tcpi: metrics.tcpi,
    committedTotal: roundToMinorUnits(
      baseSnapshot.committedTotal * Math.min(1, ratio + 0.08),
      baseSnapshot.currencyCode,
    ),
    certifiedTotal: metrics.ac,
  };

  const lines = budgetLines.map((line) => ({
    ...line,
    actualAmount: roundToMinorUnits(line.actualAmount * ratio, baseSnapshot.currencyCode),
    plannedToDate: roundToMinorUnits(line.plannedToDate * ratio, baseSnapshot.currencyCode),
    committedAmount: roundToMinorUnits(
      line.committedAmount * Math.min(1, ratio + 0.08),
      baseSnapshot.currencyCode,
    ),
  }));

  const sCurve: CostSCurvePoint[] = [
    {
      period: "2026-08",
      pv: roundToMinorUnits(metrics.pv * 0.32, baseSnapshot.currencyCode),
      ev: roundToMinorUnits(metrics.ev * 0.31, baseSnapshot.currencyCode),
      ac: roundToMinorUnits(metrics.ac * 0.3, baseSnapshot.currencyCode),
      projectedEac: null,
    },
    {
      period: "2026-09",
      pv: roundToMinorUnits(metrics.pv * 0.54, baseSnapshot.currencyCode),
      ev: roundToMinorUnits(metrics.ev * 0.52, baseSnapshot.currencyCode),
      ac: roundToMinorUnits(metrics.ac * 0.53, baseSnapshot.currencyCode),
      projectedEac: null,
    },
    {
      period: "2026-10",
      pv: roundToMinorUnits(metrics.pv * 0.78, baseSnapshot.currencyCode),
      ev: roundToMinorUnits(metrics.ev * 0.76, baseSnapshot.currencyCode),
      ac: roundToMinorUnits(metrics.ac * 0.77, baseSnapshot.currencyCode),
      projectedEac: null,
    },
    {
      period: asOfDate.slice(0, 7),
      pv: metrics.pv,
      ev: metrics.ev,
      ac: metrics.ac,
      projectedEac: metrics.ac,
    },
    {
      period: "2027-02 (F)",
      pv: roundToMinorUnits((metrics.pv + metrics.bac) * 0.5, baseSnapshot.currencyCode),
      ev: roundToMinorUnits((metrics.ev + metrics.bac) * 0.48, baseSnapshot.currencyCode),
      ac: null,
      projectedEac: roundToMinorUnits((metrics.ac + metrics.eac) * 0.5, baseSnapshot.currencyCode),
    },
    {
      period: "2027-06 (F)",
      pv: metrics.bac,
      ev: metrics.bac,
      ac: null,
      projectedEac: metrics.eac,
    },
  ];

  return { snapshot, lines, sCurve };
}
