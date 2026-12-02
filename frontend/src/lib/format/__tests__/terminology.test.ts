import { describe, expect, it } from "vitest";
import { getTerminology } from "@/i18n/terminology";

describe("market terminology layer", () => {
  it("resolves India vs Gulf billing and tax labels in English and Arabic", () => {
    const indiaEn = getTerminology("IN", "en");
    const uaeEn = getTerminology("AE", "en");
    const ksaAr = getTerminology("SA", "ar");

    expect(indiaEn.progressCertificateShort).toBe("RA Bill");
    expect(indiaEn.taxId).toBe("GSTIN");
    expect(uaeEn.progressCertificateShort).toBe("IPC");
    expect(uaeEn.taxId).toBe("TRN");
    expect(ksaAr.progressCertificateShort).toContain("IPC");
    expect(ksaAr.variationShort).toBe("أمر تغيير");
  });
});
