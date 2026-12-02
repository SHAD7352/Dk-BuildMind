import type { Locale } from "@/i18n/config";
import type { CountryCode } from "@/lib/format/currencies";

export interface MarketTerminology {
  progressCertificate: string;
  progressCertificateShort: string;
  retention: string;
  variation: string;
  variationShort: string;
  taxId: string;
  taxName: string;
  materialRequest: string;
  materialRequestShort: string;
}

const INDIA_EN: MarketTerminology = {
  progressCertificate: "RA Bill (Running Account Bill)",
  progressCertificateShort: "RA Bill",
  retention: "Retention Money",
  variation: "Change Order / Extra Item",
  variationShort: "Change Order",
  taxId: "GSTIN",
  taxName: "GST",
  materialRequest: "Material Approval",
  materialRequestShort: "MAT",
};

const INDIA_AR: MarketTerminology = {
  progressCertificate: "مستخلص أعمال (RA Bill)",
  progressCertificateShort: "مستخلص RA",
  retention: "محتجز الضمان",
  variation: "أمر تغيير / بند إضافي",
  variationShort: "أمر تغيير",
  taxId: "رقم تسجيل GSTIN",
  taxName: "ضريبة GST",
  materialRequest: "اعتماد مواد",
  materialRequestShort: "اعتماد",
};

const GULF_EN_BY_COUNTRY: Record<Exclude<CountryCode, "IN">, MarketTerminology> = {
  AE: {
    progressCertificate: "Interim Payment Certificate (IPC)",
    progressCertificateShort: "IPC",
    retention: "Retention",
    variation: "Variation Order (VO)",
    variationShort: "VO",
    taxId: "TRN",
    taxName: "VAT",
    materialRequest: "Material Inspection Request (MIR)",
    materialRequestShort: "MIR",
  },
  SA: {
    progressCertificate: "Interim Payment Certificate (IPC)",
    progressCertificateShort: "IPC",
    retention: "Retention",
    variation: "Variation Order (VO)",
    variationShort: "VO",
    taxId: "VAT Number",
    taxName: "VAT",
    materialRequest: "Material Inspection Request (MIR)",
    materialRequestShort: "MIR",
  },
  QA: {
    progressCertificate: "Interim Payment Certificate (IPC)",
    progressCertificateShort: "IPC",
    retention: "Retention",
    variation: "Variation Order (VO)",
    variationShort: "VO",
    taxId: "Tax Card No.",
    taxName: "Tax",
    materialRequest: "Material Inspection Request (MIR)",
    materialRequestShort: "MIR",
  },
  KW: {
    progressCertificate: "Interim Payment Certificate (IPC)",
    progressCertificateShort: "IPC",
    retention: "Retention",
    variation: "Variation Order (VO)",
    variationShort: "VO",
    taxId: "Tax Registration No.",
    taxName: "Tax",
    materialRequest: "Material Inspection Request (MIR)",
    materialRequestShort: "MIR",
  },
  OM: {
    progressCertificate: "Interim Payment Certificate (IPC)",
    progressCertificateShort: "IPC",
    retention: "Retention",
    variation: "Variation Order (VO)",
    variationShort: "VO",
    taxId: "VATIN",
    taxName: "VAT",
    materialRequest: "Material Inspection Request (MIR)",
    materialRequestShort: "MIR",
  },
  BH: {
    progressCertificate: "Interim Payment Certificate (IPC)",
    progressCertificateShort: "IPC",
    retention: "Retention",
    variation: "Variation Order (VO)",
    variationShort: "VO",
    taxId: "VAT Account No.",
    taxName: "VAT",
    materialRequest: "Material Inspection Request (MIR)",
    materialRequestShort: "MIR",
  },
};

const GULF_AR_BY_COUNTRY: Record<Exclude<CountryCode, "IN">, MarketTerminology> = {
  AE: {
    progressCertificate: "شهادة دفع مرحلية (IPC)",
    progressCertificateShort: "شهادة IPC",
    retention: "محتجز الضمان",
    variation: "أمر تغيير (VO)",
    variationShort: "أمر تغيير",
    taxId: "الرقم الضريبي (TRN)",
    taxName: "ضريبة القيمة المضافة",
    materialRequest: "طلب فحص مواد (MIR)",
    materialRequestShort: "MIR",
  },
  SA: {
    progressCertificate: "مستخلص دفع مرحلي (IPC)",
    progressCertificateShort: "شهادة IPC",
    retention: "محتجز الضمان",
    variation: "أمر تغيير (VO)",
    variationShort: "أمر تغيير",
    taxId: "الرقم الضريبي",
    taxName: "ضريبة القيمة المضافة",
    materialRequest: "طلب فحص مواد (MIR)",
    materialRequestShort: "MIR",
  },
  QA: {
    progressCertificate: "شهادة دفع مرحلية (IPC)",
    progressCertificateShort: "شهادة IPC",
    retention: "محتجز الضمان",
    variation: "أمر تغيير (VO)",
    variationShort: "أمر تغيير",
    taxId: "رقم البطاقة الضريبية",
    taxName: "الضريبة",
    materialRequest: "طلب فحص مواد (MIR)",
    materialRequestShort: "MIR",
  },
  KW: {
    progressCertificate: "شهادة دفع مرحلية (IPC)",
    progressCertificateShort: "شهادة IPC",
    retention: "محتجز الضمان",
    variation: "أمر تغيير (VO)",
    variationShort: "أمر تغيير",
    taxId: "رقم التسجيل الضريبي",
    taxName: "الضريبة",
    materialRequest: "طلب فحص مواد (MIR)",
    materialRequestShort: "MIR",
  },
  OM: {
    progressCertificate: "شهادة دفع مرحلية (IPC)",
    progressCertificateShort: "شهادة IPC",
    retention: "محتجز الضمان",
    variation: "أمر تغيير (VO)",
    variationShort: "أمر تغيير",
    taxId: "الرقم الضريبي (VATIN)",
    taxName: "ضريبة القيمة المضافة",
    materialRequest: "طلب فحص مواد (MIR)",
    materialRequestShort: "MIR",
  },
  BH: {
    progressCertificate: "شهادة دفع مرحلية (IPC)",
    progressCertificateShort: "شهادة IPC",
    retention: "محتجز الضمان",
    variation: "أمر تغيير (VO)",
    variationShort: "أمر تغيير",
    taxId: "رقم حساب القيمة المضافة",
    taxName: "ضريبة القيمة المضافة",
    materialRequest: "طلب فحص مواد (MIR)",
    materialRequestShort: "MIR",
  },
};

export function getTerminology(country: CountryCode, locale: Locale = "en"): MarketTerminology {
  if (country === "IN") {
    return locale === "ar" ? INDIA_AR : INDIA_EN;
  }
  return locale === "ar" ? GULF_AR_BY_COUNTRY[country] : GULF_EN_BY_COUNTRY[country];
}
