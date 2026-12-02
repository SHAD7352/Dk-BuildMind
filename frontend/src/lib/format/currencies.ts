import type { Locale } from "@/i18n/config";

export type CountryCode = "AE" | "SA" | "QA" | "KW" | "OM" | "BH" | "IN";

export type CurrencyCode =
  | "AED"
  | "SAR"
  | "QAR"
  | "KWD"
  | "OMR"
  | "BHD"
  | "INR"
  | "USD"
  | "EUR";

export interface CurrencySpec {
  code: CurrencyCode;
  nameEn: string;
  nameAr: string;
  minorUnits: 2 | 3;
  symbol: string;
}

export const CURRENCY_CATALOG: Record<CurrencyCode, CurrencySpec> = {
  AED: {
    code: "AED",
    nameEn: "UAE Dirham",
    nameAr: "درهم إماراتي",
    minorUnits: 2,
    symbol: "AED",
  },
  SAR: {
    code: "SAR",
    nameEn: "Saudi Riyal",
    nameAr: "ريال سعودي",
    minorUnits: 2,
    symbol: "SAR",
  },
  QAR: {
    code: "QAR",
    nameEn: "Qatari Riyal",
    nameAr: "ريال قطري",
    minorUnits: 2,
    symbol: "QAR",
  },
  KWD: {
    code: "KWD",
    nameEn: "Kuwaiti Dinar",
    nameAr: "دينار كويتي",
    minorUnits: 3,
    symbol: "KWD",
  },
  OMR: {
    code: "OMR",
    nameEn: "Omani Rial",
    nameAr: "ريال عماني",
    minorUnits: 3,
    symbol: "OMR",
  },
  BHD: {
    code: "BHD",
    nameEn: "Bahraini Dinar",
    nameAr: "دينار بحريني",
    minorUnits: 3,
    symbol: "BHD",
  },
  INR: {
    code: "INR",
    nameEn: "Indian Rupee",
    nameAr: "روبية هندية",
    minorUnits: 2,
    symbol: "₹",
  },
  USD: {
    code: "USD",
    nameEn: "US Dollar",
    nameAr: "دولار أمريكي",
    minorUnits: 2,
    symbol: "$",
  },
  EUR: {
    code: "EUR",
    nameEn: "Euro",
    nameAr: "يورو",
    minorUnits: 2,
    symbol: "€",
  },
};

export function getCurrencySpec(code: CurrencyCode): CurrencySpec {
  return CURRENCY_CATALOG[code];
}

export function getMinorUnits(code: CurrencyCode): 2 | 3 {
  return CURRENCY_CATALOG[code].minorUnits;
}

export function getCurrencyName(code: CurrencyCode, locale: Locale): string {
  return locale === "ar" ? CURRENCY_CATALOG[code].nameAr : CURRENCY_CATALOG[code].nameEn;
}
