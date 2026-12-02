import type { Locale } from "@/i18n/config";
import { getMinorUnits, type CurrencyCode } from "./currencies";

export interface FormatMoneyOptions {
  compact?: boolean;
  locale?: Locale;
  showSign?: boolean;
}

/**
 * Rounds a monetary amount cleanly to the currency's configured minor units
 * (2 for AED/SAR/QAR/INR/USD/EUR, 3 for KWD/OMR/BHD).
 */
export function roundToMinorUnits(amount: number, currency: CurrencyCode): number {
  const units = getMinorUnits(currency);
  const factor = 10 ** units;
  return Math.round((amount + Number.EPSILON) * factor) / factor;
}

/**
 * Formats currency using regional numbering rules:
 * - KWD, OMR, BHD always use 3 decimal places in standard mode.
 * - INR supports Indian grouping (en-IN) and Lakh/Crore compact mode.
 * - Western digits (0-9) are enforced by default via `-u-nu-latn`.
 */
export function formatMoney(
  amount: number,
  currency: CurrencyCode,
  options: FormatMoneyOptions = {},
): string {
  const { compact = false, locale = "en", showSign = false } = options;
  const rounded = roundToMinorUnits(amount, currency);
  const abs = Math.abs(rounded);
  const sign = rounded < 0 ? "-" : showSign && rounded > 0 ? "+" : "";

  if (compact && currency === "INR") {
    if (abs >= 10_000_000) {
      const crores = Number((abs / 10_000_000).toFixed(2)).toString();
      return locale === "ar" ? `${sign}₹${crores} كرور` : `${sign}₹${crores} Cr`;
    }
    if (abs >= 100_000) {
      const lakhs = Number((abs / 100_000).toFixed(2)).toString();
      return locale === "ar" ? `${sign}₹${lakhs} لاخ` : `${sign}₹${lakhs} L`;
    }
  }

  if (compact && currency !== "INR") {
    const intlLocale = locale === "ar" ? "ar-AE-u-nu-latn" : "en-US";
    const formatted = new Intl.NumberFormat(intlLocale, {
      style: "currency",
      currency,
      currencyDisplay: "code",
      notation: "compact",
      maximumFractionDigits: 2,
    }).format(abs);
    return `${sign}${formatted}`;
  }

  const minorUnits = getMinorUnits(currency);
  const intlLocale =
    currency === "INR"
      ? locale === "ar"
        ? "ar-IN-u-nu-latn"
        : "en-IN"
      : locale === "ar"
        ? "ar-AE-u-nu-latn"
        : "en-US";

  const formatted = new Intl.NumberFormat(intlLocale, {
    style: "currency",
    currency,
    currencyDisplay: currency === "INR" ? "symbol" : "code",
    minimumFractionDigits: minorUnits,
    maximumFractionDigits: minorUnits,
  }).format(abs);

  return `${sign}${formatted}`;
}
