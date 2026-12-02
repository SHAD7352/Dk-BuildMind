import type { Locale } from "@/i18n/config";
import type { CountryCode, CurrencyCode } from "@/lib/format/currencies";

export interface CountryPack {
  code: CountryCode;
  nameEn: string;
  nameAr: string;
  defaultCurrency: CurrencyCode;
  defaultTimeZone: string;
  /** UTC day indices: 0=Sun, 1=Mon, ..., 5=Fri, 6=Sat */
  defaultWeekendDays: readonly number[];
  weekendLabelEn: string;
  weekendLabelAr: string;
  taxMode: "vat" | "gst" | "none";
  defaultStandardTaxCode: string;
  contractGovernanceEn: string;
  contractGovernanceAr: string;
}

export const COUNTRY_PACKS: Record<CountryCode, CountryPack> = {
  AE: {
    code: "AE",
    nameEn: "United Arab Emirates",
    nameAr: "الإمارات العربية المتحدة",
    defaultCurrency: "AED",
    defaultTimeZone: "Asia/Dubai",
    defaultWeekendDays: [0, 6],
    weekendLabelEn: "Sat–Sun",
    weekendLabelAr: "السبت–الأحد",
    taxMode: "vat",
    defaultStandardTaxCode: "AE_VAT_STD",
    contractGovernanceEn: "FIDIC Red Book",
    contractGovernanceAr: "فيديك الكتاب الأحمر",
  },
  SA: {
    code: "SA",
    nameEn: "Saudi Arabia",
    nameAr: "المملكة العربية السعودية",
    defaultCurrency: "SAR",
    defaultTimeZone: "Asia/Riyadh",
    defaultWeekendDays: [5, 6],
    weekendLabelEn: "Fri–Sat",
    weekendLabelAr: "الجمعة–السبت",
    taxMode: "vat",
    defaultStandardTaxCode: "SA_VAT_STD",
    contractGovernanceEn: "FIDIC / Saudi Gov Works",
    contractGovernanceAr: "فيديك / نظام المنافسات",
  },
  QA: {
    code: "QA",
    nameEn: "Qatar",
    nameAr: "قطر",
    defaultCurrency: "QAR",
    defaultTimeZone: "Asia/Qatar",
    defaultWeekendDays: [5, 6],
    weekendLabelEn: "Fri–Sat",
    weekendLabelAr: "الجمعة–السبت",
    taxMode: "none",
    defaultStandardTaxCode: "OUT_OF_SCOPE",
    contractGovernanceEn: "FIDIC / Ashghal",
    contractGovernanceAr: "فيديك / أشغال",
  },
  KW: {
    code: "KW",
    nameEn: "Kuwait",
    nameAr: "الكويت",
    defaultCurrency: "KWD",
    defaultTimeZone: "Asia/Kuwait",
    defaultWeekendDays: [5, 6],
    weekendLabelEn: "Fri–Sat",
    weekendLabelAr: "الجمعة–السبت",
    taxMode: "none",
    defaultStandardTaxCode: "OUT_OF_SCOPE",
    contractGovernanceEn: "FIDIC / Kuwait MPW",
    contractGovernanceAr: "فيديك / الأشغال العامة",
  },
  OM: {
    code: "OM",
    nameEn: "Oman",
    nameAr: "عُمان",
    defaultCurrency: "OMR",
    defaultTimeZone: "Asia/Muscat",
    defaultWeekendDays: [5, 6],
    weekendLabelEn: "Fri–Sat",
    weekendLabelAr: "الجمعة–السبت",
    taxMode: "vat",
    defaultStandardTaxCode: "OM_VAT_STD",
    contractGovernanceEn: "FIDIC / Oman Standard",
    contractGovernanceAr: "فيديك / العقد الموحد",
  },
  BH: {
    code: "BH",
    nameEn: "Bahrain",
    nameAr: "البحرين",
    defaultCurrency: "BHD",
    defaultTimeZone: "Asia/Bahrain",
    defaultWeekendDays: [5, 6],
    weekendLabelEn: "Fri–Sat",
    weekendLabelAr: "الجمعة–السبت",
    taxMode: "vat",
    defaultStandardTaxCode: "BH_VAT_STD",
    contractGovernanceEn: "FIDIC / Bahrain Works",
    contractGovernanceAr: "فيديك / أشغال البحرين",
  },
  IN: {
    code: "IN",
    nameEn: "India",
    nameAr: "الهند",
    defaultCurrency: "INR",
    defaultTimeZone: "Asia/Kolkata",
    defaultWeekendDays: [0],
    weekendLabelEn: "Sunday",
    weekendLabelAr: "الأحد",
    taxMode: "gst",
    defaultStandardTaxCode: "IN_GST_18",
    contractGovernanceEn: "CPWD / IS 15883",
    contractGovernanceAr: "معايير الهندسة الهندية",
  },
};

export function getCountryPack(code: CountryCode): CountryPack {
  return COUNTRY_PACKS[code];
}

export function getCountryName(code: CountryCode, locale: Locale): string {
  return locale === "ar" ? COUNTRY_PACKS[code].nameAr : COUNTRY_PACKS[code].nameEn;
}
