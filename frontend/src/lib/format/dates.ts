import type { Locale } from "@/i18n/config";

export type CalendarDisplay = "gregorian" | "hijri";

export interface FormatDateOptions {
  locale?: Locale;
  calendar?: CalendarDisplay;
  timeZone?: string;
}

function toDate(value: Date | string): Date {
  return typeof value === "string" ? new Date(value) : value;
}

/**
 * Formats ISO or Date values as `11 Nov 2026` (Gregorian default)
 * or optional Umm al-Qura Hijri display with Western digits.
 */
export function formatDate(
  value: Date | string,
  options: FormatDateOptions = {},
): string {
  const { locale = "en", calendar = "gregorian", timeZone = "UTC" } = options;
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  if (calendar === "hijri") {
    const hijriLocale =
      locale === "ar" ? "ar-SA-u-ca-islamic-umalqura-nu-latn" : "en-u-ca-islamic-umalqura";
    return new Intl.DateTimeFormat(hijriLocale, {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone,
    }).format(date);
  }

  const gregorianLocale = locale === "ar" ? "ar-AE-u-nu-latn" : "en-GB";
  return new Intl.DateTimeFormat(gregorianLocale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone,
  }).format(date);
}

/**
 * Returns true if the given UTC date falls on one of the project's configured weekend days
 * (0 = Sunday, 5 = Friday, 6 = Saturday).
 */
export function isWeekendDay(date: Date | string, weekendDays: readonly number[]): boolean {
  const d = toDate(date);
  return weekendDays.includes(d.getUTCDay());
}

/**
 * Counts working days between two ISO date strings (inclusive of start, exclusive of end),
 * respecting the project's weekend pattern and non-working holidays.
 */
export function countWorkingDaysBetween(
  startIso: string,
  endIso: string,
  weekendDays: readonly number[],
  holidayIsos: readonly string[] = [],
): number {
  const start = new Date(`${startIso.slice(0, 10)}T00:00:00Z`);
  const end = new Date(`${endIso.slice(0, 10)}T00:00:00Z`);
  if (end <= start) return 0;

  const holidaySet = new Set(holidayIsos.map((h) => h.slice(0, 10)));
  let count = 0;
  const cursor = new Date(start);
  while (cursor < end) {
    const iso = cursor.toISOString().slice(0, 10);
    if (!weekendDays.includes(cursor.getUTCDay()) && !holidaySet.has(iso)) {
      count += 1;
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return count;
}
