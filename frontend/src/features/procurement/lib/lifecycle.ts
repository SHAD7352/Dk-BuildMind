import type { PoStatus, ProgressCertificateDto, PurchaseOrderDto } from "@/lib/api/contracts";
import { roundToMinorUnits, type CurrencyCode } from "@/lib/format";

export const PO_ALLOWED_TRANSITIONS: Record<PoStatus, PoStatus[]> = {
  Draft: ["Submitted", "Cancelled"],
  Submitted: ["Approved", "Cancelled"],
  Approved: ["Issued", "Cancelled"],
  Issued: ["Closed"],
  Closed: [],
  Cancelled: [],
};

export const CERT_ALLOWED_TRANSITIONS: Record<
  ProgressCertificateDto["status"],
  ProgressCertificateDto["status"][]
> = {
  Draft: ["Submitted"],
  Submitted: ["Certified"],
  Certified: [],
};

export function canTransitionPoStatus(from: PoStatus, to: PoStatus): boolean {
  return PO_ALLOWED_TRANSITIONS[from].includes(to);
}

export interface BudgetGuardResult {
  requiresOverride: boolean;
  canApprove: boolean;
  excessAmount: number;
}

/**
 * Checks whether committing `amount` exceeds `remainingBudget`.
 * When over budget, approval requires an explicit `overrideReason` (>= 5 chars).
 */
export function checkPoBudgetGuard(params: {
  amount: number;
  remainingBudget: number;
  overrideReason: string | null | undefined;
}): BudgetGuardResult {
  const excessAmount = Math.max(0, params.amount - params.remainingBudget);
  const requiresOverride = params.amount > params.remainingBudget;
  const hasReason = Boolean(params.overrideReason && params.overrideReason.trim().length >= 5);
  return {
    requiresOverride,
    canApprove: !requiresOverride || hasReason,
    excessAmount,
  };
}

export type TransitionPoResult =
  | { ok: true; po: PurchaseOrderDto }
  | {
      ok: false;
      errorCode: "INVALID_TRANSITION" | "OVERRIDE_REASON_REQUIRED";
    };

export function transitionPo(params: {
  po: PurchaseOrderDto;
  targetStatus: PoStatus;
  remainingBudget: number;
  overrideReason?: string | null;
}): TransitionPoResult {
  const { po, targetStatus, remainingBudget } = params;
  if (!canTransitionPoStatus(po.status, targetStatus)) {
    return { ok: false, errorCode: "INVALID_TRANSITION" };
  }

  const nextReason = params.overrideReason ?? po.overrideReason;
  if (targetStatus === "Approved") {
    const guard = checkPoBudgetGuard({
      amount: po.amount,
      remainingBudget,
      overrideReason: nextReason,
    });
    if (!guard.canApprove) {
      return { ok: false, errorCode: "OVERRIDE_REASON_REQUIRED" };
    }
  }

  return {
    ok: true,
    po: {
      ...po,
      status: targetStatus,
      overrideReason: nextReason ? nextReason.trim() : po.overrideReason,
    },
  };
}

export interface TaxSplitLine {
  labelEn: string;
  labelAr: string;
  ratePct: number;
  amount: number;
}

export interface CertificateCalculation {
  retentionHeld: number;
  taxableAmount: number;
  taxAmount: number;
  netPayable: number;
  taxLines: TaxSplitLine[];
}

export function calculateCertificateTaxLines(params: {
  grossCertified: number;
  retentionHeld: number;
  taxCode: string;
  taxAmount: number;
  currencyCode: CurrencyCode;
}): TaxSplitLine[] {
  const taxable = Math.max(0, params.grossCertified - params.retentionHeld);
  if (params.taxCode.startsWith("IN_GST")) {
    const half = roundToMinorUnits(params.taxAmount / 2, params.currencyCode);
    const otherHalf = roundToMinorUnits(params.taxAmount - half, params.currencyCode);
    const totalRate = taxable > 0 ? Math.round((params.taxAmount / taxable) * 100) : 18;
    return [
      {
        labelEn: "CGST",
        labelAr: "ضريبة CGST المركزية",
        ratePct: totalRate / 2,
        amount: half,
      },
      {
        labelEn: "SGST",
        labelAr: "ضريبة SGST للولاية",
        ratePct: totalRate / 2,
        amount: otherHalf,
      },
    ];
  }

  const ratePct = taxable > 0 ? Math.round((params.taxAmount / taxable) * 100) : 0;
  return [
    {
      labelEn: params.taxCode.includes("VAT") ? "VAT" : "Tax",
      labelAr: params.taxCode.includes("VAT") ? "ضريبة القيمة المضافة" : "الضريبة",
      ratePct,
      amount: roundToMinorUnits(params.taxAmount, params.currencyCode),
    },
  ];
}
