import { describe, expect, it } from "vitest";
import type { PurchaseOrderDto } from "@/lib/api/contracts";
import {
  calculateCertificateTaxLines,
  checkPoBudgetGuard,
  transitionPo,
} from "../lifecycle";

const SAMPLE_PO: PurchaseOrderDto = {
  id: "po-test-1",
  projectId: "proj-dxb-01",
  poNumber: "PO-TEST-001",
  vendorId: "vnd-ae-1",
  costCodeId: "cc-dxb-01",
  titleEn: "Rebar Lot 4",
  titleAr: "دفعة حديد تسليح ٤",
  currencyCode: "AED",
  amount: 500_000,
  status: "Submitted",
  overrideReason: null,
  issuedDate: "2026-12-01",
};

describe("Procurement PO Lifecycle & Regional Tax Engine", () => {
  it("blocks PO approval when exceeding remaining budget without an override reason", () => {
    const guard = checkPoBudgetGuard({
      amount: 500_000,
      remainingBudget: 350_000,
      overrideReason: "",
    });
    expect(guard.requiresOverride).toBe(true);
    expect(guard.excessAmount).toBe(150_000);
    expect(guard.canApprove).toBe(false);

    const res = transitionPo({
      po: SAMPLE_PO,
      targetStatus: "Approved",
      remainingBudget: 350_000,
      overrideReason: null,
    });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errorCode).toBe("OVERRIDE_REASON_REQUIRED");
    }
  });

  it("allows over-budget PO approval once a valid override reason is supplied", () => {
    const res = transitionPo({
      po: SAMPLE_PO,
      targetStatus: "Approved",
      remainingBudget: 350_000,
      overrideReason: "Client VO-004 instruction covers rebar scope surge",
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.po.status).toBe("Approved");
      expect(res.po.overrideReason).toContain("VO-004");
    }
  });

  it("enforces valid PO status transitions", () => {
    const invalid = transitionPo({
      po: { ...SAMPLE_PO, status: "Draft" },
      targetStatus: "Issued",
      remainingBudget: 1_000_000,
    });
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) {
      expect(invalid.errorCode).toBe("INVALID_TRANSITION");
    }
  });

  it("splits India GST certificates into CGST + SGST vs Gulf single VAT line", () => {
    const indiaTax = calculateCertificateTaxLines({
      grossCertified: 24_500_000,
      retentionHeld: 1_225_000,
      taxCode: "IN_GST_18",
      taxAmount: 4_189_500,
      currencyCode: "INR",
    });
    expect(indiaTax).toHaveLength(2);
    const [cgst, sgst] = indiaTax;
    expect(cgst?.labelEn).toBe("CGST");
    expect(sgst?.labelEn).toBe("SGST");
    expect((cgst?.amount ?? 0) + (sgst?.amount ?? 0)).toBe(4_189_500);

    const uaeTax = calculateCertificateTaxLines({
      grossCertified: 18_400_000,
      retentionHeld: 1_840_000,
      taxCode: "AE_VAT_STD",
      taxAmount: 828_000,
      currencyCode: "AED",
    });
    expect(uaeTax).toHaveLength(1);
    expect(uaeTax[0]?.labelEn).toBe("VAT");
  });
});
