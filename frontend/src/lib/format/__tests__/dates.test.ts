import { describe, expect, it } from "vitest";
import { countWorkingDaysBetween, formatDate, isWeekendDay } from "../dates";
import { getCountryPack } from "@/lib/regional/country-packs";

describe("regional dates and work calendars", () => {
  it("formats Gregorian dates as 11 Nov 2026 by default", () => {
    expect(formatDate("2026-11-11T00:00:00Z", { locale: "en", timeZone: "UTC" })).toBe(
      "11 Nov 2026",
    );
  });

  it("formats optional Hijri Umm al-Qura dates with Western digits", () => {
    const hijri = formatDate("2026-11-11T00:00:00Z", {
      locale: "ar",
      calendar: "hijri",
      timeZone: "Asia/Riyadh",
    });
    expect(hijri).toMatch(/[0-9]/);
    expect(hijri.length).toBeGreaterThan(4);
  });

  it("handles Friday-Saturday (KSA/Kuwait) vs Saturday-Sunday (UAE) vs Sunday (India) weekends", () => {
    const ksa = getCountryPack("SA");
    const uae = getCountryPack("AE");
    const india = getCountryPack("IN");

    // 2026-11-13 is Friday, 2026-11-14 is Saturday, 2026-11-15 is Sunday
    expect(isWeekendDay("2026-11-13T00:00:00Z", ksa.defaultWeekendDays)).toBe(true);
    expect(isWeekendDay("2026-11-15T00:00:00Z", ksa.defaultWeekendDays)).toBe(false);

    expect(isWeekendDay("2026-11-13T00:00:00Z", uae.defaultWeekendDays)).toBe(false);
    expect(isWeekendDay("2026-11-14T00:00:00Z", uae.defaultWeekendDays)).toBe(true);

    expect(isWeekendDay("2026-11-15T00:00:00Z", india.defaultWeekendDays)).toBe(true);
    expect(isWeekendDay("2026-11-14T00:00:00Z", india.defaultWeekendDays)).toBe(false);

    // 7 calendar days Mon 09 Nov -> Mon 16 Nov:
    // Fri-Sat weekend = 5 working days; Sat-Sun = 5 working days; Sun-only = 6 working days
    expect(countWorkingDaysBetween("2026-11-09", "2026-11-16", ksa.defaultWeekendDays)).toBe(5);
    expect(countWorkingDaysBetween("2026-11-09", "2026-11-16", uae.defaultWeekendDays)).toBe(5);
    expect(countWorkingDaysBetween("2026-11-09", "2026-11-16", india.defaultWeekendDays)).toBe(6);
  });
});
