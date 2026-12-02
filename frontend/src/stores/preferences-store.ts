"use client";

import { create } from "zustand";
import type { Locale } from "@/i18n/config";
import type { CalendarDisplay } from "@/lib/format/dates";
import type { CountryCode } from "@/lib/format/currencies";

interface PreferencesState {
  locale: Locale;
  calendar: CalendarDisplay;
  regionFilter: CountryCode | "ALL";
  setLocaleState: (locale: Locale) => void;
  setCalendar: (calendar: CalendarDisplay) => void;
  setRegionFilter: (region: CountryCode | "ALL") => void;
}

export const usePreferencesStore = create<PreferencesState>((set) => ({
  locale: "en",
  calendar: "gregorian",
  regionFilter: "ALL",
  setLocaleState: (locale) => set({ locale }),
  setCalendar: (calendar) => set({ calendar }),
  setRegionFilter: (regionFilter) => set({ regionFilter }),
}));
