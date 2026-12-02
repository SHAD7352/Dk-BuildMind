import { describe, expect, it } from "vitest";
import { formatMoney, roundToMinorUnits } from "../money";
import { getMinorUnits } from "../currencies";

describe("regional money formatting", () => {
  it("uses 2 minor units for AED, SAR, QAR, INR and 3 for KWD, OMR, BHD", () => {
    expect(getMinorUnits("AED")).toBe(2);
    expect(getMinorUnits("SAR")).toBe(2);
    expect(getMinorUnits("QAR")).toBe(2);
    expect(getMinorUnits("INR")).toBe(2);
    expect(getMinorUnits("KWD")).toBe(3);
    expect(getMinorUnits("OMR")).toBe(3);
    expect(getMinorUnits("BHD")).toBe(3);
  });

  it("formats 3-decimal currencies with exact 3 decimal places", () => {
    expect(roundToMinorUnits(1250.4567, "KWD")).toBe(1250.457);
    expect(formatMoney(1250.5, "KWD")).toBe("KWD\u00a01,250.500");
    expect(formatMoney(42.1, "OMR")).toBe("OMR\u00a042.100");
    expect(formatMoney(98.25, "BHD")).toBe("BHD\u00a098.250");
  });

  it("formats 2-decimal Gulf and India currencies accurately", () => {
    expect(formatMoney(320000, "AED")).toBe("AED\u00a0320,000.00");
    expect(formatMoney(325000, "INR")).toBe("₹3,25,000.00");
  });

  it("supports Indian lakh and crore compact mode and Western digits in Arabic", () => {
    expect(formatMoney(42000000, "INR", { compact: true })).toBe("₹4.2 Cr");
    expect(formatMoney(1850000, "INR", { compact: true })).toBe("₹18.5 L");
    const arKwd = formatMoney(125.45, "KWD", { locale: "ar" });
    expect(arKwd).toMatch(/[0-9]/);
    expect(arKwd).toContain("125.450");
  });
});
